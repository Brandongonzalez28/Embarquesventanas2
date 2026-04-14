const CATALOGO_RUTAS = {
    "67A01": { entrada: "06:00", salida: "07:00" },
    "67A02": { entrada: "07:15", salida: "08:15" },
    "67A03": { entrada: "09:30", salida: "10:30" },
    "67A04": { entrada: "12:00", salida: "11:30" }, // Nota: revisar en tu tabla, dice salida antes que entrada
    "67A05": { entrada: "16:00", salida: "17:00" },
    "74A01": { entrada: "06:00", salida: "07:00" },
    "74A02": { entrada: "10:00", salida: "11:00" },
    "74A03": { entrada: "11:00", salida: "12:00" },
    "74A04": { entrada: "11:00", salida: "12:00", dias: [2, 4, 5] }, // Mar, Jue, Vie
    "72A01": { entrada: "06:15", salida: "08:15" },
    "72A02": { entrada: "10:00", salida: "12:00", dias: [4] },       // Solo Jueves
    "72A03": { entrada: "11:00", salida: "13:00" },
    "75A01": { entrada: "06:30", salida: "07:00" },
    "75A02": { entrada: "08:00", salida: "09:00" },
    "75A03": { entrada: "09:00", salida: "10:00" },
    "75A04": { entrada: "10:00", salida: "11:00" },
    "75A05": { entrada: "11:30", salida: "12:30" },
    "75A06": { entrada: "12:45", salida: "13:45" },
    "75A07": { entrada: "16:00", salida: "17:00" },
    "75A08": { entrada: "10:00", salida: "11:00", dias: [2, 4] },    // Mar y Jue
    "1": { entrada: "05:00", salida: "06:30" },
    "2": { entrada: "06:00", salida: "07:30" },
    "3": { entrada: "07:00", salida: "08:30" },
    "4": { entrada: "07:00", salida: "08:30" },
    "5": { entrada: "07:00", salida: "08:30" },
    "6": { entrada: "07:00", salida: "08:30" },
    "7": { entrada: "07:00", salida: "08:30" },
    "9": { entrada: "07:00", salida: "08:30" },
    "10": { entrada: "07:00", salida: "08:30" },
    "11": { entrada: "07:00", salida: "08:30" },
    "12": { entrada: "07:00", salida: "08:30" },
    // Puedes seguir agregando las de la imagen aquí...
};

// Actualizar reloj y autocompletado
document.addEventListener('DOMContentLoaded', () => {
    mostrarDatos();
    const listado = document.getElementById('listaRutas');
    Object.keys(CATALOGO_RUTAS).forEach(r => {
        let option = document.createElement('option');
        option.value = r;
        listado.appendChild(option);
    });
});

setInterval(() => {
    const ahora = new Date();
    document.getElementById('reloj').innerText = ahora.toLocaleTimeString();
    document.getElementById('fecha').innerText = ahora.toLocaleDateString();
}, 1000);

function registrarMovimiento(tipo) {
    const rutaID = document.getElementById('ruta').value.toUpperCase();
    const caja = document.getElementById('caja').value;
    const datosRuta = CATALOGO_RUTAS[rutaID];

    if (!datosRuta || !caja) {
        alert("⚠️ Ruta no válida o falta N° de Caja");
        return;
    }

    // --- NUEVA LÓGICA DE VALIDACIÓN POR DÍA ---
    if (datosRuta.dias) {
        const hoy = new Date().getDay(); // 0=Dom, 1=Lun, 2=Mar...
        if (!datosRuta.dias.includes(hoy)) {
            const nombresDias = {2: "Martes", 4: "Jueves", 5: "Viernes"};
            const diasPermitidos = datosRuta.dias.map(d => nombresDias[d]).join(", ");
            
            alert(`🚫 Error: La ruta ${rutaID} no está programada para hoy. \nSolo corre los días: ${diasPermitidos}`);
            return; // Bloquea el registro
        }
    }
    // ------------------------------------------

    const ahora = new Date();
    const horaRealStr = ahora.getHours().toString().padStart(2, '0') + ":" + 
                        ahora.getMinutes().toString().padStart(2, '0');

    const horaPlanificada = tipo === 'ENTRADA' ? datosRuta.entrada : datosRuta.salida;
    
    // Calcular diferencia
    const [hP, mP] = horaPlanificada.split(':').map(Number);
    const hR = ahora.getHours();
    const mR = ahora.getMinutes();
    const diferencia = (hR * 60 + mR) - (hP * 60 + mP);

    const registro = {
        ruta: rutaID,
        caja: caja,
        tipo: tipo,
        plan: horaPlanificada,
        real: horaRealStr,
        retraso: diferencia > 0 ? diferencia : 0,
        estado: diferencia > 0 ? "RETRASO" : "A TIEMPO"
    };

    if (diferencia > 0) document.getElementById('alarma').play();

    let historial = JSON.parse(localStorage.getItem('kubika_log')) || [];
    historial.push(registro);
    localStorage.setItem('kubika_log', JSON.stringify(historial));
    
    mostrarDatos();
    document.getElementById('caja').value = "";
}
function mostrarDatos() {
    const cuerpo = document.getElementById('cuerpoTabla');
    const datos = JSON.parse(localStorage.getItem('kubika_log')) || [];
    cuerpo.innerHTML = datos.reverse().map(item => `
        <tr class="${item.retraso > 0 ? 'fila-retraso' : ''}">
            <td>${item.ruta}</td>
            <td><b>${item.caja}</b></td>
            <td><span class="badge ${item.tipo.toLowerCase()}">${item.tipo}</span></td>
            <td>${item.plan}</td>
            <td>${item.real}</td>
            <td class="${item.retraso > 0 ? 'txt-alerta' : 'txt-ok'}">${item.retraso} min</td>
            <td class="${item.retraso > 0 ? 'txt-alerta' : 'txt-ok'}">${item.estado}</td>
        </tr>
    `).join('');
}

function exportarExcel() {
    const datos = JSON.parse(localStorage.getItem('kubika_log')) || [];
    if (datos.length === 0) return alert("Sin datos");
    let csv = "Ruta,Caja,Movimiento,Plan,Real,Retraso,Estado\n";
    datos.forEach(r => csv += `${r.ruta},${r.caja},${r.tipo},${r.plan},${r.real},${r.retraso},${r.estado}\n`);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Reporte_Kubika.csv';
    a.click();
}

function limpiarDatos() {
    if(confirm("¿Borrar registros del turno?")) {
        localStorage.removeItem('kubika_log');
        mostrarDatos();
    }
}