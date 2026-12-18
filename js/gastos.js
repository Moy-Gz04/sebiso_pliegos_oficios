const API =

"https://api.nouve.mx/pliegos";

/* =========================
   ELEMENTOS
========================= */

const tbody =
document.getElementById(
    "tbodyRegistros"
);

const selectArea =
document.getElementById(
    "selectArea"
);

const saldoDisponible =
document.getElementById(
    "saldoDisponible"
);

/* =========================
   MODALES
========================= */

function abrirModal(id){

    const modal =
    document.getElementById(id);

    if(modal){

        modal.style.display = "flex";

    }

}

function cerrarModal(id){

    const modal =
    document.getElementById(id);

    if(modal){

        modal.style.display = "none";

    }

}

/* =========================
   MODAL ERROR
========================= */

function mostrarError(mensaje){

    document.getElementById(
        "mensajeModalError"
    ).innerText = mensaje;

    abrirModal("modalError");

}

/* =========================
   MODAL ÉXITO
========================= */

function mostrarExito(mensaje){

    document.getElementById(
        "mensajeModalExito"
    ).innerText = mensaje;

    abrirModal("modalExito");

}

/* =========================
   MAPA ÁREAS
========================= */

const mapaAreas = {

    "UP-01":"UP-01-DESPACHO",

    "UP-CA":"UP-CA",

    "UP-01-S-DRM":"UP-01-S-DRM",

    "UP-04":"UP-04-DGFA",

    "UP-05":"UP-05-Subse_I_D",

    "UP-06":"UP-06-DGOLP",

    "UP-07":"UP-07-MIGRANTES",

    "UP-08":"UP-08-ASISTENCIA",

    "UP-13":"UP-13-SSPSyFA",

    "UP-14":"UP-14-DISCAPACIDAD",

    "UP-15":"UP-15-SSDSyH",

    "UP-16":"UP-16"

};

/* =========================
   NORMALIZAR ESTATUS
========================= */

function normalizarEstatus(estatus){

    return String(
        estatus || ''
    )

    .trim()

    .toUpperCase();

}

/* =========================
   LINK PDF
   Devuelve el enlace "Ver X" si el archivo existe,
   o un botón deshabilitado "Sin X" si no existe.
========================= */

function linkPDF(url, textoSi, textoNo){

    if(url){

        return `
            <a
                href="${url}"
                target="_blank"
                class="btn-link"
            >

                ${textoSi}

            </a>
        `;

    }

    return `
        <button
            type="button"
            class="btn-link btn-link-vacio"
            disabled
        >

            ${textoNo}

        </button>
    `;

}

/* =========================
   CARGAR REGISTROS
========================= */

async function cargarRegistros(){

    try{

        const area =
        selectArea.value;

        if(!area){

            tbody.innerHTML = "";

            saldoDisponible.innerHTML =
            "$0.00";

            return;
        }

        const areaPresupuesto =
        mapaAreas[area];

        /* =========================
           REGISTROS
        ========================= */

        const respuesta =
        await fetch(

            `${API}/api/registros/${area}`,

            {

                cache:"no-store"

            }

        );

        if(!respuesta.ok){

            throw new Error(
                "Error obteniendo registros"
            );

        }

        const data =
        await respuesta.json();
        if(selectArea.value !== area) return;   // ya se eligió otra U.P.: no pintar datos viejos


        const registrosPendientes =

            data.filter((registro) => {

                const estatus =

                    normalizarEstatus(
                        registro.estatus
                    );

                return (

                    estatus === "ENVIADO"

                );

            });

        /* =========================
           PRESUPUESTO
        ========================= */

        const presupuestoRespuesta =
        await fetch(

            `${API}/api/presupuestos/${areaPresupuesto}`,

            {

                cache:"no-store"

            }

        );

        if(!presupuestoRespuesta.ok){

            throw new Error(
                "Error obteniendo presupuesto"
            );

        }

        const presupuestoData =
        await presupuestoRespuesta.json();
        if(selectArea.value !== area) return;   // ya se eligió otra U.P.: no pintar datos viejos


        const presupuestos =

            presupuestoData.presupuestos || [];

        let saldo = 0;

        if(
            presupuestos.length > 0
        ){

            saldo =
            parseFloat(

                presupuestos[0]
                .saldo_restante || 0

            );

        }

        saldoDisponible.innerHTML =

            `$${saldo.toLocaleString(

                "es-MX",

                {

                    minimumFractionDigits:2

                }

            )}`;

        /* =========================
           LIMPIAR
        ========================= */

        tbody.innerHTML = "";

        /* =========================
           VACÍO
        ========================= */

        if(registrosPendientes.length === 0){

            tbody.innerHTML = `

                <div class="registro-card">

                    <div class="texto-vacio">

                        No hay registros pendientes de revisión

                    </div>

                </div>

            `;

            return;

        }

        /* =========================
           RECORRER
        ========================= */

        registrosPendientes.forEach((registro) => {

            const estatusNormalizado =

                normalizarEstatus(
                    registro.estatus
                );

            const yaPagado =

                registro.pagado === true ||

                estatusNormalizado === 'PAGADO' ||

                estatusNormalizado === 'ACEPTADO';

            /* =========================
               BOTÓN PAGAR
            ========================= */

            const botonPagar = yaPagado

            ? `

                <button
                    class="btn-pagado"
                    disabled
                >

                    PAGADO

                </button>

            `

            : `

                <button
                    class="btn-pagar"
                    onclick="pagarRegistro(
                        ${registro.id},
                        '${registro.codigo}'
                    )"
                >

                    PAGAR

                </button>

            `;

            /* =========================
               BOTÓN RECHAZAR
            ========================= */

            const botonRechazar = yaPagado

            ? `

                <button
                    class="btn-deshabilitado"
                    disabled
                >

                    BLOQUEADO

                </button>

            `

            : `

                <button
                    class="btn-rechazar"
                    onclick="confirmarRechazo(
                        '${registro.codigo}'
                    )"
                >

                    RECHAZAR

                </button>

            `;

            /* =========================
               ESTATUS VISUAL
            ========================= */

            let estatusVisual =
            estatusNormalizado;

            if(yaPagado){

                estatusVisual =
                'PAGADO';

            }

        const cantidadPagada = parseFloat(registro.cantidad_pagada || 0)
            .toLocaleString('es-MX', { style:'currency', currency:'MXN' });

        // misma tarjeta que el registro del área (css/registro-compacto.css)
        const ico = {
            doc:   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
            falta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" stroke-dasharray="3 3"/></svg>'
        };
        const docs = [
            ["Oficio",         registro.oficio_pdf,      "Oficio de comisión"],
            ["Pliego",         registro.pliego_pdf,      "Pliego de comisión"],
            ["SPG",            registro.spg_pdf,         "Solicitud Programática del Gasto"],
            ["LAG",            registro.recibo_pdf,      "Leyenda Alusiva al Gasto"],
            ["Recibo",         registro.factura_pdf,     "Recibo"],
            ["Anexo C",        registro.oficio2_pdf,     "Anexo C"],
            ["Tabla de datos", registro.tabla_datos_pdf, "Tabla de datos"]
        ];
        const listos = docs.filter(d => d[1]).length;
        const fichas = docs.map(([corto, url, largo]) => url
            ? `<a class="rc-doc rc-doc--listo" href="${url}" target="_blank" rel="noopener" title="Abrir ${largo}">${ico.doc}<span>${corto}</span></a>`
            : `<span class="rc-doc rc-doc--falta" title="${largo}: pendiente">${ico.falta}<span>${corto}</span></span>`
        ).join("");
        const fechaCorta = registro.fecha
            ? new Date(registro.fecha).toLocaleString("es-MX", { dateStyle:"short", timeStyle:"short" })
            : "-";

        tbody.innerHTML += `
    <div class="registro-card card-registro rc rc-admin ${yaPagado ? 'rc-pagado' : ''}">

        <div class="rc-cab">
            <div class="rc-quien">
                <span class="rc-persona">${registro.persona || '-'}</span>
                <span class="rc-meta"><span class="rc-codigo">${registro.codigo || '-'}</span><span class="rc-punto" aria-hidden="true"></span>${fechaCorta}</span>
            </div>
            <div class="rc-der">
                ${obtenerBadgeAdmin(estatusVisual)}
                <label class="rc-importe" title="Cantidad a pagar">
                    <span>$</span>
                    ${yaPagado
                        ? `<input type="text" class="input-cantidad" value="${cantidadPagada.replace('$', '')}" readonly aria-label="Cantidad pagada">`
                        : `<input type="number" class="input-cantidad" id="cantidad-${registro.id}" placeholder="Cantidad" min="1" step="0.01" aria-label="Cantidad a pagar a ${registro.persona || ''}">`}
                </label>
            </div>
        </div>

        <div class="rc-docs">
            <span class="rc-docs-cuenta" title="Documentos generados"><b>${listos}</b>/${docs.length}</span>
            ${fichas}
        </div>

        <div class="rc-pie">
            <label class="rc-obs rc-obs--admin">
                <span>Observaciones del área</span>
                <textarea class="textarea-observaciones-admin" rows="2" readonly placeholder="Sin observaciones">${registro.observaciones || ''}</textarea>
            </label>
            <label class="rc-obs">
                <span>Observaciones de administración</span>
                <textarea
                    class="textarea-observaciones textarea-obs-admin"
                    id="obs-admin-${registro.codigo}"
                    rows="2"
                    placeholder="Motivo del rechazo…"
                    ${yaPagado ? 'readonly' : ''}
                >${registro.observaciones_admin || ''}</textarea>
            </label>
            <div class="rc-acciones">
                ${botonPagar}
                ${botonRechazar}
            </div>
        </div>

    </div>
`;
        });

    }

    catch(error){

        console.log(
            "ERROR CARGANDO:",
            error
        );

        tbody.innerHTML = `

            <div class="registro-card">

                <div class="texto-vacio">

                    Error cargando registros

                </div>

            </div>

        `;

    }

}

/* =========================
   BADGE ESTATUS
========================= */

function obtenerBadgeAdmin(estatus){

    if(estatus === "ENVIADO"){

        return `

            <span
                class="badge-estatus badge-revision">

                A Revisar

            </span>

        `;

    }

    if(

        estatus === "PAGADO"

        ||

        estatus === "ACEPTADO"

    ){

        return `

            <span
                class="badge-estatus badge-aceptado">

                Pagado

            </span>

        `;

    }

    if(estatus === "RECHAZADO"){

        return `

            <span
                class="badge-estatus badge-rechazado">

                Rechazado

            </span>

        `;

    }

    return `

        <span
            class="badge-estatus">

            Desconocido

        </span>

    `;

}

/* =========================
   PAGAR
========================= */

async function pagarRegistro(

    id,
    codigo

){

    try{

        const input =
        document.getElementById(

            `cantidad-${id}`

        );

        if(!input){

            mostrarError(
                "No se encontró el campo de cantidad"
            );

            return;
        }

        const cantidad =
        parseFloat(
            input.value
        );

        if(

            !cantidad ||

            cantidad <= 0

        ){

            mostrarError(
                "Ingrese una cantidad válida"
            );

            return;

        }

        document.getElementById(
            "mensajeModalPago"
        ).innerText =

        `¿Registrar pago de $${cantidad.toFixed(2)}?`;

        abrirModal(
            "modalConfirmarPago"
        );

        document.getElementById(

            "btnConfirmarPago"

        ).onclick = async () => {

            cerrarModal(
                "modalConfirmarPago"
            );

            try{

                const respuesta =
                await fetch(

                    `${API}/api/gastos/registrar`,

                    {

                        method:"POST",

                        headers:{

                            "Content-Type":
                            "application/json"

                        },

                        body:JSON.stringify({

                            registro_id:id,

                            cantidad

                        })

                    }

                );

                const data =
                await respuesta.json();

                if(!respuesta.ok || !data.ok){

                    mostrarError(

                        data.msg ||

                        data.error ||

                        "Error registrando pago"

                    );

                    return;

                }

                mostrarExito(
                    "Pago registrado correctamente"
                );

                await cargarRegistros();

            }

            catch(error){

                console.log(
                    "ERROR PAGAR:",
                    error
                );

                mostrarError(
                    "Error servidor"
                );

            }

        };

    }

    catch(error){

        console.log(
            "ERROR PAGAR:",
            error
        );

        mostrarError(
            "Error servidor"
        );

    }

}

/* =========================
   CONFIRMAR RECHAZO
========================= */

function confirmarRechazo(codigo){

    document.getElementById(

        "mensajeModalRechazo"

    ).innerText =

    "¿Desea rechazar este registro?";

    abrirModal(
        "modalConfirmarRechazo"
    );

    document.getElementById(

        "btnConfirmarRechazo"

    ).onclick = async () => {

        cerrarModal(
            "modalConfirmarRechazo"
        );

        await rechazarRegistro(codigo);

    };

}

/* =========================
   RECHAZAR
========================= */

async function rechazarRegistro(codigo){

    try{

        const textarea =
        document.getElementById(

            `obs-admin-${codigo}`

        );

        const observacionesAdmin =
        textarea.value.trim();

        if(!observacionesAdmin){

            mostrarError(

                "Debes escribir una observación"

            );

            return;

        }

        const observacionResponse =
        await fetch(

            `${API}/api/registros/observaciones-admin/${codigo}`,

            {

                method:'PUT',

                headers:{

                    'Content-Type':
                    'application/json'

                },

                body:JSON.stringify({

                    observaciones_admin:
                    observacionesAdmin

                })

            }

        );

        const observacionData =
        await observacionResponse.json();

        if(!observacionResponse.ok){

            mostrarError(

                observacionData.error ||

                "Error guardando observación"

            );

            return;

        }

        const rechazoResponse =
        await fetch(

            `${API}/api/registros/estatus/${codigo}`,

            {

                method:'PUT',

                headers:{

                    'Content-Type':
                    'application/json'

                },

                body:JSON.stringify({

                    estatus:'Rechazado'

                })

            }

        );

        const rechazoData =
        await rechazoResponse.json();

        if(!rechazoResponse.ok){

            mostrarError(

                rechazoData.error ||

                "Error rechazando"

            );

            return;

        }

        mostrarExito(
            "Registro rechazado"
        );

        await cargarRegistros();

    }

    catch(error){

        console.log(
            "ERROR RECHAZAR:",
            error
        );

        mostrarError(
            "Error rechazando registro"
        );

    }

}

/* =========================
   FORMATEAR FECHA
========================= */

function formatearFecha(fecha){

    if(!fecha){

        return "-";
    }

    return new Date(fecha)

    .toLocaleString(
        "es-MX"
    );

}

/* =========================
   CAMBIO ÁREA
========================= */

selectArea.addEventListener(

    "change",

    async () => {

        await cargarRegistros();

    }

);

/* =========================
   AUTO REFRESH
========================= */

setInterval(

    cargarRegistros,

    30000

);

/* =========================
   INIT
========================= */

cargarRegistros();