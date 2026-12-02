#!/usr/bin/env node
/**
 * Calcula el trazado de las rutas que no tienen uno, igual que lo hace el mapa en vivo
 * (servicio peatonal de OSRM sobre OpenStreetMap), y lo guarda en rutas.json.
 *
 * Uso:
 *   node scripts/calcular-trazados.mjs [rutas.json ...] [--forzar] [--solo=1,2,3]
 *
 * - Por defecto edita api/data/rutas.json. Pasa también data/rutas.json del repo de la API
 *   para dejar ambas copias iguales (se consulta OSRM una sola vez por ruta).
 * - Solo toca rutas sin "trazado". Un trazado oficial (GPX) nunca se pisa.
 *   Con --forzar se vuelven a calcular los que ya son "calculado".
 * - Guarda "trazado" y "trazadoOrigen": "calculado" (el mapa avisa que puede diferir del sendero oficial).
 * - Aplica los mismos filtros de confianza que src/hooks/useTrazado.ts. Las rutas que no pasan
 *   se informan al final: normalmente su inicio o fin no está sobre un camino y hay que corregir
 *   las coordenadas.
 * - Si una ruta es un circuito o da vueltas, puedes agregar "viaPuntos": [[lat, lon], ...] en su JSON:
 *   OSRM pasará por esos puntos (en orden) entre el inicio y el fin.
 * - Variable OSRM_URL para usar otro servidor (por defecto el de FOSSGIS que usa openstreetmap.org).
 */
import { readFileSync, writeFileSync } from 'node:fs';

const SERVICIO = process.env.OSRM_URL || 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/';
const DESVIO_MAXIMO_M = 300;
const PAUSA_MS = 1100;

const args = process.argv.slice(2);
const forzar = args.includes('--forzar');
const solo = args.find(a => a.startsWith('--solo='))?.slice(7).split(',').map(Number);
const archivos = args.filter(a => !a.startsWith('--'));
if (archivos.length === 0) archivos.push('api/data/rutas.json');

function metros(a, b) {
    const rad = Math.PI / 180;
    const dLat = (b[0] - a[0]) * rad;
    const dLon = (b[1] - a[1]) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

const conCoordenadas = u => u && Number.isFinite(u.latitud) && Number.isFinite(u.longitud)
    && !(u.latitud === 0 && u.longitud === 0);

/** Une la línea con los marcadores A y B si OSRM los movió hasta el camino más cercano. */
function unirConExtremos(puntos, inicio, fin) {
    const r = [...puntos];
    if (metros(inicio, r[0]) > 0.5) r.unshift(inicio);
    if (metros(fin, r.at(-1)) > 0.5) r.push(fin);
    return r;
}

/** Quita puntos a menos de 8 m del anterior (conserva el último) y redondea a 6 decimales (~0,1 m) para que la línea siga tocando las letras al acercar el mapa. */
function simplificar(puntos) {
    const salida = [puntos[0]];
    for (let i = 1; i < puntos.length; i++) {
        if (metros(salida.at(-1), puntos[i]) >= 8 || i === puntos.length - 1) salida.push(puntos[i]);
    }
    return salida.map(([lat, lon]) => [Number(lat.toFixed(6)), Number(lon.toFixed(6))]);
}

const cache = new Map();
async function calcular(inicio, fin, via = []) {
    const clave = `${inicio};${via.join('|')};${fin}`;
    if (cache.has(clave)) return cache.get(clave);
    const paradas = [inicio, ...via, fin].map(([lat, lon]) => `${lon},${lat}`).join(';');
    const url = `${SERVICIO}${paradas}?overview=full&geometries=geojson`;
    let resultado;
    try {
        const respuesta = await fetch(url);
        if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
        const datos = await respuesta.json();
        const ruta = datos.routes?.[0];
        const desvio = Math.max(...(datos.waypoints ?? []).map(w => w.distance), 0);
        const recta = metros(inicio, fin);
        if (datos.code !== 'Ok' || !ruta) resultado = { error: `OSRM respondió ${datos.code}` };
        else if (desvio > DESVIO_MAXIMO_M) resultado = { error: `inicio o fin a ${Math.round(desvio)} m del camino más cercano` };
        else if (ruta.distance > Math.max(recta * 4, 1500) && !via.length) resultado = { error: `rodeo excesivo (${Math.round(ruta.distance)} m para ${Math.round(recta)} m en línea recta)` };
        else {
            const puntos = ruta.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
            resultado = { trazado: simplificar(unirConExtremos(puntos, inicio, fin)), metros: ruta.distance };
        }
    } catch (error) {
        resultado = { error: `no se pudo consultar OSRM (${error.message})` };
    }
    cache.set(clave, resultado);
    await new Promise(r => setTimeout(r, PAUSA_MS));
    return resultado;
}

const informe = [];
for (const archivo of archivos) {
    const original = readFileSync(archivo, 'utf-8');
    const sangria = original.match(/\n( +)\S/)?.[1].length ?? 2;
    const rutas = JSON.parse(original);
    let cambios = 0;

    for (const ruta of rutas) {
        if (solo && !solo.includes(ruta.id)) continue;
        const etiqueta = `${ruta.id} ${ruta.nombre}`;
        const nota = (estado, detalle = '') => { if (archivo === archivos[0]) informe.push([etiqueta, estado, detalle]); };

        if (ruta.trazado?.length > 1 && !(forzar && ruta.trazadoOrigen === 'calculado')) {
            nota('omitida', ruta.trazadoOrigen === 'calculado' ? 'ya tiene trazado calculado' : ruta.trazadoOrigen === 'aproximado' ? 'tiene trazado aproximado (reemplázalo con un GPX)' : 'ya tiene trazado oficial');
            continue;
        }
        const { ubicacionInicio: a, ubicacionFin: b } = ruta;
        if (!conCoordenadas(a) || !conCoordenadas(b)) { nota('SIN COORDENADAS', 'falta inicio y/o fin'); continue; }
        if (a.latitud === b.latitud && a.longitud === b.longitud) { nota('INICIO = FIN', 'definir un fin distinto o dejarla como punto/circuito'); continue; }

        const via = Array.isArray(ruta.viaPuntos) ? ruta.viaPuntos : [];
        const r = await calcular([a.latitud, a.longitud], [b.latitud, b.longitud], via);
        if (r.error) { nota('SIN TRAZADO', r.error); continue; }
        ruta.trazado = r.trazado;
        ruta.trazadoOrigen = 'calculado';
        cambios++;
        nota('ok', `${r.trazado.length} puntos, ${(r.metros / 1000).toFixed(2)} km por camino (distanciaKm declarada: ${ruta.distanciaKm})`);
    }

    // Cada punto del trazado en una sola línea: [lat, lon]
    const texto = JSON.stringify(rutas, null, sangria)
        .replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1, $2]');
    writeFileSync(archivo, texto + (original.endsWith('\n') ? '\n' : ''));
    console.log(`${archivo}: ${cambios} ruta(s) actualizadas.`);
}

console.log('\nResumen:');
for (const [ruta, estado, detalle] of informe) console.log(`  [${estado}] ${ruta}${detalle ? ' — ' + detalle : ''}`);
