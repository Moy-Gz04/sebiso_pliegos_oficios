const API =

"https://api.nouve.mx/pliegos";

/* =========================
   ELEMENTOS
========================= */

const tbody =

document.getElementById(
    "tbodyPagados"
);

const selectArea =

document.getElementById(
    "selectArea"
);

const inputBusqueda =

document.getElementById(
    "inputBusqueda"
);

const contadorResultados =

document.getElementById(
    "contadorResultados"
);

/* =========================
   VARIABLES
========================= */

let registrosPagados = [];

/* =========================
   CARGAR REGISTROS
========================= */

async function cargarPagados(){

    try{

        const area =
        selectArea.value;
        if(!area) return;   // aún no se elige U.P. (la carpeta muestra la nota)


        const respuesta =
        await fetch(

            `${API}/api/registros/${area}`

        );

        const data =
        await respuesta.json();
        if(selectArea.value !== area) return;   // ya se eligió otra U.P.: no pintar datos viejos


        console.log(data);

        /* =========================
           SOLO PAGADOS
        ========================= */

        registrosPagados =

            data.filter((registro) => {

                return (

                    registro.pagado == true ||

                    registro.pagado == "true" ||

                    registro.pagado == 1

                );

            });

        pintarTabla(
            registrosPagados
        );

    }

    catch(error){

        console.log(error);

        alert(
            "Error cargando registros"
        );

    }

}

/* =========================
   PINTAR TABLA
========================= */

function pintarTabla(registros){

    tbody.innerHTML = "";

    contadorResultados.innerHTML =

        `${registros.length} registros`;

    if(registros.length === 0){

        tbody.innerHTML = `

            <tr>

                <td colspan="7">

                    No se encontraron registros

                </td>

            </tr>

        `;

        return;

    }

    registros.forEach((registro) => {

        tbody.innerHTML += `

            <tr>

                <td>

                    ${registro.codigo || '-'}

                </td>

                <td>

                    ${registro.persona || '-'}

                </td>

                <td>

                    ${formatearFecha(
                        registro.fecha
                    )}

                </td>

                <td>

                    ${
                        registro.oficio_pdf

                        ?

                        `<a
                            href="${registro.oficio_pdf}"
                            target="_blank"
                            class="btn-pdf"
                        >

                            Ver Oficio

                        </a>`

                        :

                        'Sin PDF'
                    }

                </td>

                <td>

                    ${
                        registro.pliego_pdf

                        ?

                        `<a
                            href="${registro.pliego_pdf}"
                            target="_blank"
                            class="btn-pdf"
                        >

                            Ver Pliego

                        </a>`

                        :

                        'Sin PDF'
                    }

                </td>

                <td>

                    $${parseFloat(
                        registro.cantidad_pagada || 0
                    ).toFixed(2)}

                </td>

                <td>

                    <span class="estado-pagado">

                        PAGADO

                    </span>

                </td>

            </tr>

        `;

    });

}

/* =========================
   BUSCADOR
========================= */

inputBusqueda.addEventListener(
    "input",
    () => {
        const texto =
            inputBusqueda.value
            .toLowerCase()
            .trim();
        const filtrados =
            registrosPagados.filter((registro) => {
                const persona =
                    (
                        registro.persona || ""
                    )
                    .toLowerCase();
                const fecha =
                    formatearFecha(
                        registro.fecha
                    )
                    .toLowerCase();
                return (
                    persona.includes(texto)
                    ||
                    fecha.includes(texto)
                );
            });
        pintarTabla(
            filtrados
        );
    }
);

/* =========================
   FORMATEAR FECHA
========================= */

function formatearFecha(fecha){

    if(!fecha){

        return '-';

    }

    return new Date(fecha)
    .toLocaleString(
        "es-MX"
    );

}

/* =========================
   CAMBIO AREA
========================= */

selectArea.addEventListener(

    "change",

    cargarPagados

);

/* =========================
   INIT
========================= */

cargarPagados();