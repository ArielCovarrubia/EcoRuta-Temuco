import { useEffect, useState } from 'react';
import type { Ruta } from '../types/ruta';
import { tieneCoordenadas } from '../utils/rutas';

/**
 * Recorrido que se dibuja en el mapa de una ruta (BUG-06).
 * 1. "datos": la ruta trae su trazado (por ejemplo, convertido desde un GPX). Es el recorrido oficial.
 * 2. "calculado": se pide al servicio peatonal de OSRM sobre OpenStreetMap el camino entre
 *    el inicio y el fin. Sigue senderos y calles reales, pero puede no ser el sendero oficial.
 * 3. "recta": no hay trazado confiable; se mantiene la línea punteada entre inicio y fin.
 */
export type FuenteTrazado = 'datos' | 'calculado' | 'aproximado' | 'recta';

// Servicio público de FOSSGIS (el mismo que usa openstreetmap.org para indicaciones a pie).
const SERVICIO = 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/';
// Si el servicio tiene que mover el inicio o el fin más que esto para llegar a un camino, no se confía.
const DESVIO_MAXIMO_M = 300;

function distanciaM(a: [number, number], b: [number, number]): number {
    const rad = Math.PI / 180;
    const dLat = (b[0] - a[0]) * rad;
    const dLon = (b[1] - a[1]) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

/** Si OSRM movió el inicio o el fin hasta el camino más cercano, la línea se une al marcador A/B. */
export function unirConExtremos(puntos: [number, number][], inicio: [number, number], fin: [number, number]): [number, number][] {
    const resultado = [...puntos];
    if (distanciaM(inicio, resultado[0]) > 0.5) resultado.unshift(inicio);
    if (distanciaM(fin, resultado[resultado.length - 1]) > 0.5) resultado.push(fin);
    return resultado;
}

interface RespuestaOsrm {
    code: string;
    routes?: { geometry: { coordinates: [number, number][] }; distance: number }[];
    waypoints?: { distance: number }[];
}

async function calcular(inicio: [number, number], fin: [number, number], senal: AbortSignal) {
    const clave = `trazado:${inicio.join(',')};${fin.join(',')}`;
    try {
        const guardado = sessionStorage.getItem(clave);
        if (guardado) return JSON.parse(guardado) as [number, number][] | null;
    } catch { /* sin sessionStorage: se calcula igual */ }

    const url = `${SERVICIO}${inicio[1]},${inicio[0]};${fin[1]},${fin[0]}?overview=full&geometries=geojson`;
    const respuesta = await fetch(url, { signal: senal });
    if (!respuesta.ok) throw new Error(`OSRM ${respuesta.status}`);
    const datos: RespuestaOsrm = await respuesta.json();
    const ruta = datos.routes?.[0];
    const desvio = Math.max(...(datos.waypoints ?? []).map(w => w.distance), 0);
    const recta = distanciaM(inicio, fin);
    // Se descarta si no hay ruta, si los extremos quedan lejos de un camino o si el rodeo es absurdo.
    const confiable = datos.code === 'Ok' && ruta && desvio <= DESVIO_MAXIMO_M && ruta.distance <= Math.max(recta * 4, 1500);
    const trazado = confiable ? unirConExtremos(ruta.geometry.coordinates.map(([lon, lat]) => [lat, lon] as [number, number]), inicio, fin) : null;
    try { sessionStorage.setItem(clave, JSON.stringify(trazado)); } catch { /* sin espacio: no importa */ }
    return trazado;
}

export function useTrazado(ruta: Ruta): { trazado?: [number, number][]; fuente: FuenteTrazado } {
    const propio = ruta.trazado && ruta.trazado.length > 1 ? ruta.trazado : undefined;
    const { ubicacionInicio: a, ubicacionFin: b } = ruta;
    const distintos = tieneCoordenadas(a) && tieneCoordenadas(b) && (a.latitud !== b.latitud || a.longitud !== b.longitud);
    const [calculado, setCalculado] = useState<[number, number][] | undefined>();

    useEffect(() => {
        setCalculado(undefined);
        if (propio || !distintos) return;
        const control = new AbortController();
        calcular([a.latitud, a.longitud], [b.latitud, b.longitud], control.signal)
            .then(t => setCalculado(t ?? undefined))
            .catch(() => { /* sin conexión o servicio caído: queda la línea recta */ });
        return () => control.abort();
    }, [propio, distintos, a.latitud, a.longitud, b.latitud, b.longitud]);

    if (propio) return { trazado: propio, fuente: ruta.trazadoOrigen === 'oficial' || !ruta.trazadoOrigen ? 'datos' : ruta.trazadoOrigen };
    if (calculado) return { trazado: calculado, fuente: 'calculado' };
    return { fuente: 'recta' };
}
