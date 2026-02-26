// app.js - Lógica Principal Limpia y Revisada

const turnos = JSON.parse(localStorage.getItem('turnosApp')) || [];
let catalogoServicios = JSON.parse(localStorage.getItem('serviciosApp')) || [
    { id: 1, nombre: "Manicura Tradicional", horas: 1 },
    { id: 2, nombre: "Limpieza Facial", horas: 1.5 }
];

let vistaActual = 'pendientes'; 
let balanceOculto = true; 
let totalDineroGlobal = 0; 

// Referencias HTML
const listaTurnos = document.getElementById('turnos-contenedor');
const listaServicios = document.getElementById('servicios-contenedor');
const seccionTurnos = document.getElementById('seccion-turnos');
const seccionServicios = document.getElementById('seccion-servicios');

const textoBalance = document.getElementById('texto-balance');
const btnToggleBalance = document.getElementById('btn-toggle-balance');
const iconoOjoAbierto = document.getElementById('icono-ojo-abierto');
const iconoOjoCerrado = document.getElementById('icono-ojo-cerrado');

const tabPendientes = document.getElementById('tab-pendientes');
const tabHistorial = document.getElementById('tab-historial');
const tabServicios = document.getElementById('tab-servicios');

const btnNuevoTurno = document.getElementById('btn-nuevo-turno');
const btnNuevoServicio = document.getElementById('btn-nuevo-servicio');

const modalTurno = document.getElementById('modal-turno');
const modalCobro = document.getElementById('modal-cobro');
const modalServicio = document.getElementById('modal-servicio');
const selectServicio = document.getElementById('servicio');

// Funciones Principales
function renderizarBalance() {
    if (balanceOculto) {
        textoBalance.textContent = "$***.**";
        iconoOjoAbierto.classList.add('hidden');
        iconoOjoCerrado.classList.remove('hidden');
    } else {
        textoBalance.textContent = `$${totalDineroGlobal.toFixed(2)}`;
        iconoOjoAbierto.classList.remove('hidden');
        iconoOjoCerrado.classList.add('hidden');
    }
}

function actualizarCatálogoServicios() {
    selectServicio.innerHTML = '<option value="" disabled selected>Selecciona un servicio...</option>';
    catalogoServicios.forEach(servicio => {
        const option = document.createElement('option');
        option.value = servicio.nombre;
        option.textContent = `${servicio.nombre} (${servicio.horas} hs)`;
        option.dataset.horas = servicio.horas; 
        selectServicio.appendChild(option);
    });

    listaServicios.innerHTML = '';
    if (catalogoServicios.length === 0) {
        listaServicios.innerHTML = '<li class="py-4 text-gray-500 text-center">No hay servicios en el catálogo.</li>';
        return;
    }

    catalogoServicios.forEach(servicio => {
        const li = document.createElement('li');
        li.className = 'py-3 flex justify-between items-center border-b border-gray-100 last:border-0';
        li.innerHTML = `
            <div>
                <p class="font-semibold text-gray-800">${servicio.nombre}</p>
                <p class="text-sm text-gray-500">Duración: ${servicio.horas} hs</p>
            </div>
            <button onclick="eliminarServicio(${servicio.id})" class="text-red-500 hover:bg-red-50 p-2 rounded-full transition" title="Borrar servicio">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
        `;
        listaServicios.appendChild(li);
    });
}

function actualizarInterfaz() {
    listaTurnos.innerHTML = '';
    totalDineroGlobal = 0;
    let elementosDibujados = 0;

    turnos.sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));
    if (vistaActual === 'historial') turnos.reverse();

    turnos.forEach((turno) => {
        if (turno.estado === 'realizado') totalDineroGlobal += turno.monto;
        if (vistaActual === 'pendientes' && turno.estado === 'realizado') return;
        if (vistaActual === 'historial' && turno.estado === 'pendiente') return;

        elementosDibujados++;
        const fechaObj = new Date(turno.fechaHora);
        const opcionesFecha = { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' };
        const fechaFormateada = fechaObj.toLocaleDateString('es-AR', opcionesFecha);
        const horasDelTurno = (turno.duracionMs / (1000 * 60 * 60)) || 2; 

        const li = document.createElement('li');
        li.className = 'py-3 flex justify-between items-center border-b border-gray-100 last:border-0';
        
        let areaAcciones = turno.estado === 'pendiente' 
            ? `<div class="flex items-center space-x-2">
                <button onclick="abrirModalCobro(${turno.id})" class="bg-green-100 text-green-600 hover:bg-green-200 p-2 rounded-full"><svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg></button>
                <button onclick="eliminarTurno(${turno.id})" class="text-red-500 hover:bg-red-50 p-2 rounded-full"><svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
               </div>`
            : `<div class="flex items-center space-x-3">
                <p class="font-bold text-green-600">$${turno.monto.toFixed(2)}</p>
                <button onclick="eliminarTurno(${turno.id})" class="text-red-500 hover:bg-red-50 p-2 rounded-full"><svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
               </div>`;

        li.innerHTML = `
            <div class="flex-1">
                <p class="font-semibold text-gray-800">${turno.cliente}</p>
                <div class="flex flex-col">
                    <span class="text-sm text-gray-500">${turno.servicio}</span>
                    <span class="text-xs text-pink-500 font-medium">📅 ${fechaFormateada}</span>
                </div>
            </div>
            ${areaAcciones}
        `;
        listaTurnos.appendChild(li);
    });

    if (elementosDibujados === 0) {
        listaTurnos.innerHTML = vistaActual === 'pendientes' 
            ? '<li class="py-4 text-gray-500 text-center">No hay turnos pendientes.</li>'
            : '<li class="py-4 text-gray-500 text-center">No hay turnos en el historial.</li>';
    }

    renderizarBalance(); 
}

window.eliminarTurno = function(id) {
    if (confirm("¿Eliminar este turno?")) {
        const index = turnos.findIndex(t => t.id === id);
        turnos.splice(index, 1);
        localStorage.setItem('turnosApp', JSON.stringify(turnos));
        actualizarInterfaz();
    }
}

window.abrirModalCobro = function(id) {
    document.getElementById('turno-id-cobro').value = id;
    modalCobro.classList.remove('hidden');
}

window.eliminarServicio = function(id) {
    if (confirm("¿Estás seguro? Borrar este servicio no afectará a los turnos que ya lo tenían agendado, pero no podrás elegirlo para turnos nuevos.")) {
        catalogoServicios = catalogoServicios.filter(s => s.id !== id);
        localStorage.setItem('serviciosApp', JSON.stringify(catalogoServicios));
        actualizarCatálogoServicios(); 
    }
}

// Eventos Interfaz
btnToggleBalance.addEventListener('click', () => {
    balanceOculto = !balanceOculto;
    renderizarBalance();
});

function cambiarPestana(pestaña) {
    vistaActual = pestaña;
    
    [tabPendientes, tabHistorial, tabServicios].forEach(tab => {
        tab.classList.remove('text-pink-500', 'border-b-2', 'border-pink-500');
        tab.classList.add('text-gray-500');
    });

    seccionTurnos.classList.add('hidden');
    seccionServicios.classList.add('hidden');
    btnNuevoTurno.classList.add('hidden');
    btnNuevoServicio.classList.add('hidden');

    if (pestaña === 'pendientes') {
        tabPendientes.classList.add('text-pink-500', 'border-b-2', 'border-pink-500');
        seccionTurnos.classList.remove('hidden');
        btnNuevoTurno.classList.remove('hidden');
        actualizarInterfaz();
    } else if (pestaña === 'historial') {
        tabHistorial.classList.add('text-pink-500', 'border-b-2', 'border-pink-500');
        seccionTurnos.classList.remove('hidden');
        actualizarInterfaz();
    } else if (pestaña === 'servicios') {
        tabServicios.classList.add('text-pink-500', 'border-b-2', 'border-pink-500');
        seccionServicios.classList.remove('hidden');
        btnNuevoServicio.classList.remove('hidden');
    }
}

tabPendientes.addEventListener('click', () => cambiarPestana('pendientes'));
tabHistorial.addEventListener('click', () => cambiarPestana('historial'));
tabServicios.addEventListener('click', () => cambiarPestana('servicios'));

// Eventos Modales
btnNuevoTurno.addEventListener('click', () => modalTurno.classList.remove('hidden'));
document.getElementById('btn-cancelar-turno').addEventListener('click', () => {
    modalTurno.classList.add('hidden');
    document.getElementById('formulario-turno').reset();
});

document.getElementById('formulario-turno').addEventListener('submit', (evento) => {
    evento.preventDefault();
    const fechaHoraVal = document.getElementById('fecha-hora').value;
    const opcionSeleccionada = selectServicio.options[selectServicio.selectedIndex];
    
    if (!opcionSeleccionada) {
        alert("Debes agregar al menos un servicio en el catálogo primero.");
        return;
    }

    const horasServicio = parseFloat(opcionSeleccionada.dataset.horas);
    const duracionMs = horasServicio * 60 * 60 * 1000;
    const inicioNuevoTurno = new Date(fechaHoraVal).getTime();
    const finNuevoTurno = inicioNuevoTurno + duracionMs;

    const haySuperposicion = turnos.some(turno => {
        const inicioExistente = new Date(turno.fechaHora).getTime();
        const duracionExistenteMs = turno.duracionMs || (2 * 60 * 60 * 1000);
        const finExistente = inicioExistente + duracionExistenteMs;
        return (inicioExistente < finNuevoTurno) && (inicioNuevoTurno < finExistente);
    });

    if (haySuperposicion) {
        alert(`⚠️ ¡Horario no disponible! Se superpone con otro turno.`);
        return; 
    }
    
    turnos.push({
        id: Date.now(),
        cliente: document.getElementById('cliente').value,
        servicio: opcionSeleccionada.value,
        fechaHora: fechaHoraVal,
        duracionMs: duracionMs,
        monto: 0,
        estado: 'pendiente'
    });

    localStorage.setItem('turnosApp', JSON.stringify(turnos));
    actualizarInterfaz();
    modalTurno.classList.add('hidden');
    document.getElementById('formulario-turno').reset();
});

document.getElementById('btn-cancelar-cobro').addEventListener('click', () => {
    modalCobro.classList.add('hidden');
    document.getElementById('formulario-cobro').reset();
});

document.getElementById('formulario-cobro').addEventListener('submit', (evento) => {
    evento.preventDefault();
    const idTurno = parseInt(document.getElementById('turno-id-cobro').value);
    const montoFinal = parseFloat(document.getElementById('monto-cobro').value);

    const turno = turnos.find(t => t.id === idTurno);
    if (turno) {
        turno.estado = 'realizado';
        turno.monto = montoFinal;
    }

    localStorage.setItem('turnosApp', JSON.stringify(turnos));
    actualizarInterfaz();
    modalCobro.classList.add('hidden');
    document.getElementById('formulario-cobro').reset();
});

btnNuevoServicio.addEventListener('click', () => modalServicio.classList.remove('hidden'));
document.getElementById('btn-cancelar-servicio').addEventListener('click', () => {
    modalServicio.classList.add('hidden');
    document.getElementById('formulario-servicio').reset();
});

document.getElementById('formulario-servicio').addEventListener('submit', (evento) => {
    evento.preventDefault();
    catalogoServicios.push({
        id: Date.now(),
        nombre: document.getElementById('nombre-servicio').value,
        horas: parseFloat(document.getElementById('horas-servicio').value)
    });
    localStorage.setItem('serviciosApp', JSON.stringify(catalogoServicios));
    actualizarCatálogoServicios(); 
    modalServicio.classList.add('hidden');
    document.getElementById('formulario-servicio').reset();
});

// Inicialización
actualizarCatálogoServicios(); 
cambiarPestana('pendientes');