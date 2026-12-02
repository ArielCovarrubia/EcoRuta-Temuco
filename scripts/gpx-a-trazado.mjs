#!/usr/bin/env node
/**
 * Convierte un archivo GPX en el recorrido ("trazado") de una ruta (BUG-06, BUG-07).
 *
 * Uso:
 *   node scripts/gpx-a-trazado.mjs <archivo.gpx> <idRuta> [rutas.json]
 *
 * - Lee los puntos <trkpt> (o <rtept>) del GPX.
 * - Descarta puntos a menos de 10 m del anterior y redondea a 5 decimales (~1 m).
 * - En la ruta indicada actualiza: trazado, distanciaKm, y la latitud/longitud de
 *   ubicacionInicio y ubicacionFin (los nombres de los lugares no se tocan).
 * - Por defecto edita api/data/rutas.json. Haz lo mismo en data/rutas.json del repo de la API.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const [, , archivoGpx, idTexto, archivoRutas = 'api/data/rutas.json'] = process.argv;
if (!archivoGpx || !idTexto) {
    console.error('Uso: node scripts/gpx-a-trazado.mjs <archivo.gpx> <idRuta> [rutas.json]');
    process.exit(1);
}

const gpx = readFileSync(archivoGpx, 'utf-8');
const etiqueta = /<(?:trkpt|rtept)\b[^>]*>/g;
const puntos = [];
for (const [texto] of gpx.matchAll(etiqueta)) {
    const lat = Number(texto.match(/lat="([^"]+)"/)?.[1]);
    const lon = Number(texto.match(/lon="([^"]+)"/)?.[1]);
    if (Number.isFinite(lat) && Number.isFinite(lon)) puntos.push([lat, lon]);
}
if (puntos.length < 2) {
    console.error('El GPX no tiene al menos dos puntos <trkpt> o <rtept>.');
    process.exit(1);
}

function metros(a, b) {
    const rad = Math.PI / 180;
    const dLat = (b[0] - a[0]) * rad;
    const dLon = (b[1] - a[1]) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

let total = 0;
const trazado = [puntos[0]];
for (let i = 1; i < puntos.length; i++) {
    total += metros(puntos[i - 1], puntos[i]);
    const ultimo = trazado[trazado.length - 1];
    if (metros(ultimo, puntos[i]) >= 10 || i === puntos.length - 1) trazado.push(puntos[i]);
}
const redondo = trazado.map(([lat, lon]) => [Number(lat.toFixed(5)), Number(lon.toFixed(5))]);

const original = readFileSync(archivoRutas, 'utf-8');
const sangria = original.match(/\n( +)\S/)?.[1].length ?? 2;
const rutas = JSON.parse(original);
const ruta = rutas.find(r => r.id === Number(idTexto));
if (!ruta) {
    console.error(`No existe la ruta con id ${idTexto} en ${archivoRutas}.`);
    process.exit(1);
}

ruta.trazado = redondo;
ruta.distanciaKm = Math.round(total / 100) / 10;
ruta.ubicacionInicio = { ...ruta.ubicacionInicio, latitud: redondo[0][0], longitud: redondo[0][1] };
ruta.ubicacionFin = { ...ruta.ubicacionFin, latitud: redondo.at(-1)[0], longitud: redondo.at(-1)[1] };
delete ruta.ubicacionAproximada;

// Cada punto del trazado en una sola línea: [lat, lon]
const texto = JSON.stringify(rutas, null, sangria)
    .replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1, $2]');
writeFileSync(archivoRutas, texto + (original.endsWith('\n') ? '\n' : ''));
console.log(`Ruta ${ruta.id} (${ruta.nombre}): ${redondo.length} puntos, ${ruta.distanciaKm} km. Guardado en ${archivoRutas}.`);
