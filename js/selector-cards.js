/**********************************************************************
 *
 * SELECTOR EN CARDS
 * Convierte cada <select data-cards> en una fila de cards de selección
 * (mismo estilo que las pestañas de «Viáticos por U.P.»). El <select>
 * sigue existiendo oculto: los scripts de cada página lo leen y escuchan
 * su «change» como siempre, así que no hay que tocarlos.
 *
 **********************************************************************/

(function(){

    const DESCRIPTOR = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");

    // abreviatura de cada U.P. (la misma en todas las páginas)
    const ABREV = {
        "01":"Despacho", "CA":"Coordinación", "01-S-DRM":"S DRM", "04":"DGFA", "05":"Subse I D",
        "06":"DGOLP", "07":"Migrantes", "08":"Asistencia", "13":"SSPSyFA", "14":"Discapacidad",
        "15":"SSDSyH", "16":"DGSP"
    };
    const NOMBRE = { "16":"Dirección General de Servidores del Pueblo" };

    // por valor de la opción: «UP-05-Subse_I_D» / «UP-05» → { titulo:"UP-05", detalle:"Subse I D" }
    function partes(texto, valor){
        const v = String(valor || texto).trim().toUpperCase().replace(/^UP-?/, "");
        const clave = v.startsWith("01-S") ? "01-S-DRM" : /(^|-)CA$/.test(v) ? "CA" : v.split("-")[0];
        if(!(clave in ABREV)) return { titulo:texto.trim(), detalle:"", nombre:texto.trim() };
        const titulo = clave === "CA" ? "UP-CA" : "UP-" + clave.slice(0, 2);
        return { titulo, detalle:ABREV[clave], nombre:`${titulo} · ${NOMBRE[clave] || ABREV[clave]}` };
    }

    function convertir(select){

        // en modo carpeta la página abre sin U.P. elegida
        if(select.dataset.cards === "carpeta"){
            if(![...select.options].some(o => o.value === "")){
                select.insertBefore(new Option("Selecciona un área", "", true, true), select.firstChild);
            }
            select.options[0].disabled = true;
            select.value = "";
        }

        const caja = document.createElement("div");
        caja.className = "sc-cards" + (select.dataset.cards === "chico" ? " sc-chico" : "");
        caja.setAttribute("role", "tablist");
        caja.setAttribute("aria-label", select.getAttribute("aria-label") || select.id);

        [...select.options].forEach(op => {
            if(op.disabled) return;
            const { titulo, detalle, nombre } = partes(op.textContent, select.dataset.cards === "carpeta-fija" ? op.textContent : op.value);
            const b = document.createElement("button");
            b.type = "button";
            b.className = "sc-card";
            b.setAttribute("role", "tab");
            b.dataset.valor = op.value;
            b.innerHTML = `<b>${titulo}</b>` + (detalle ? `<small>${detalle}</small>` : "");
            b.title = nombre;
            b.addEventListener("click", () => {
                if(select.value === op.value) return;
                select.value = op.value;
                select.dispatchEvent(new Event("change", { bubbles:true }));
            });
            caja.appendChild(b);
        });

        function marcar(){
            caja.querySelectorAll(".sc-card").forEach(b => {
                const activo = b.dataset.valor === DESCRIPTOR.get.call(select);
                b.setAttribute("aria-selected", activo);
                if(activo && caja.scrollWidth > caja.clientWidth){
                    caja.scrollLeft = b.offsetLeft - caja.clientWidth / 2 + b.offsetWidth / 2;
                }
            });
        }

        // si un script cambia select.value (p. ej. al abrir «Editar»), las cards lo reflejan
        Object.defineProperty(select, "value", {
            configurable:true,
            get(){ return DESCRIPTOR.get.call(this); },
            set(v){ DESCRIPTOR.set.call(this, v); marcar(); }
        });
        select.addEventListener("change", marcar);

        select.hidden = true;
        select.after(caja);
        marcar();

        // «carpeta-fija»: vista de una sola U.P. (la del área), su pestaña siempre al frente
        if(select.dataset.cards === "carpeta" || select.dataset.cards === "carpeta-fija") armarCarpeta(select, caja);
    }

    /* ---------- CARPETA ----------
       Las cards se vuelven los separadores (pestañas) de una carpeta y todo
       el contenido de la vista queda dentro de ella como una hoja. */
    function armarCarpeta(select, caja){
        const cont = select.closest(".contenedor-pagos, .contenedor-presupuesto");
        if(!cont) return;
        const fila = select.closest(".fila");
        caja.classList.add("cp-pestanas");
        const carpeta = document.createElement("div");
        carpeta.className = "cp-carpeta";
        const hoja = document.createElement("div");
        hoja.className = "cp-hoja";
        [...cont.childNodes].forEach(n => hoja.appendChild(n));
        if(fila){ fila.querySelector("label")?.remove(); fila.classList.add("cp-fila-vacia"); }
        carpeta.appendChild(hoja);
        cont.append(caja, carpeta);

        // Al cambiar de pestaña: se vacían al instante las listas (nada de la U.P. anterior)
        // y la hoja se despliega UNA vez, cuando llegan los datos de la nueva U.P.
        const listas = () => hoja.querySelectorAll("tbody, .contenedor-registros");
        let espera = null;
        const desplegar = () => {
            clearTimeout(espera); espera = null;
            hoja.classList.remove("cp-cargando");
            hoja.querySelectorAll(".tabla-container:not(:has(.contenedor-registros)), .form-presupuesto, .historial-container").forEach((h, i) => {
                h.classList.remove("hoja-anim"); void h.offsetWidth;
                h.style.animationDelay = i * 120 + "ms";
                h.classList.add("hoja-anim");
            });
        };
        const esperarDatos = () => {
            hoja.classList.add("cp-cargando");
            listas().forEach(l => {
                l.innerHTML = l.tagName === "TBODY"
                    ? `<tr data-carga><td colspan="12" class="cp-cargando-txt">Cargando registros…</td></tr>`
                    : `<div data-carga class="cp-cargando-txt">Cargando registros…</div>`;
            });
            clearTimeout(espera);
            espera = setTimeout(desplegar, 8000);   // por si la U.P. no trae nada
        };
        // nota dorada mientras no se elige U.P.
        const nota = document.createElement("div");
        nota.className = "cp-postit";
        nota.setAttribute("role", "note");
        nota.innerHTML = `<span class="cp-postit-cinta" aria-hidden="true"></span>
            <p>Selecciona la <b>Unidad Presupuestal</b> en las pestañas de arriba para administrarla</p>
            <span class="cp-postit-flecha" aria-hidden="true">↑</span>`;
        carpeta.appendChild(nota);
        const sinUP = () => carpeta.classList.toggle("cp-sin-up", !select.value);

        select.addEventListener("change", () => { sinUP(); if(select.value) esperarDatos(); });
        if(select.dataset.cards === "carpeta-fija" && select.value) esperarDatos();
        sinUP();
        hoja._cpDatosListos = () => { if(espera) desplegar(); };
        animarDatos(hoja);
    }

    /* ---------- ANIMACIÓN DE DATOS ---------- */
    const QUIETO = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function animarDatos(raiz){
        // llegan datos reales → se despliega la hoja; los registros de Pliegos (cada uno es una hoja) caen escalonados
        const obs = new MutationObserver(muts => {
            const nuevos = [];
            muts.forEach(m => m.addedNodes.forEach(n => {
                if(n.nodeType === 1 && !n.hasAttribute("data-carga")) nuevos.push(n);
            }));
            if(!nuevos.length) return;
            const esperaba = raiz.classList.contains("cp-cargando");
            raiz._cpDatosListos?.();
            if(QUIETO || !esperaba) return;
            nuevos.filter(n => n.classList.contains("registro-card"))
                  .forEach((n, i) => { n.style.animationDelay = Math.min(i, 10) * 60 + "ms"; n.classList.add("cp-dato"); });
        });
        raiz.querySelectorAll("tbody, .contenedor-registros").forEach(l => obs.observe(l, { childList:true }));

        // la cifra de saldo cuenta hasta su valor
        raiz.querySelectorAll("#saldoDisponible").forEach(el => {
            let previo = 0, animando = false;
            const leer = t => Number(String(t).replace(/[^0-9.-]/g, "")) || 0;
            const fmt = v => v.toLocaleString("es-MX", { style:"currency", currency:"MXN" });
            new MutationObserver(() => {
                if(animando) return;
                const meta = leer(el.textContent), desde = previo, t0 = performance.now();
                if(meta === desde) return;
                previo = meta; animando = true;
                const paso = (t) => {
                    const k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3);
                    el.textContent = fmt(desde + (meta - desde) * e);
                    if(k < 1) requestAnimationFrame(paso);
                    else { el.textContent = fmt(meta); requestAnimationFrame(() => { animando = false; }); }
                };
                requestAnimationFrame(paso);
                const card = el.closest(".saldo-card");
                if(card){ card.classList.remove("cp-pulso"); void card.offsetWidth; card.classList.add("cp-pulso"); }
            }).observe(el, { childList:true, characterData:true, subtree:true });
        });
    }

    document.querySelectorAll("select[data-cards]").forEach(convertir);

})();
