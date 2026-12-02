import type { Ruta, FiltrosRuta, Ubicacion } from '../types/ruta.ts';

/**
 * Normaliza textos para comparar sin distinguir mayúsculas ni tildes (Resuelve BUG-12).
 */
export function normalizarTexto(texto: string): string {
    return (texto || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

/** Algunas rutas todavía no tienen coordenadas medidas (quedan en 0, 0). */
export function tieneCoordenadas(ubicacion: Ubicacion): boolean {
    return ubicacion.latitud !== 0 || ubicacion.longitud !== 0;
}

/** Número pseudoaleatorio estable a partir de un texto (FNV-1a de 32 bits). */
function semilla(texto: string): number {
    let h = 0x811c9dc5;
    for (let i = 0; i < texto.length; i++) {
        h ^= texto.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
    }
    // Mezcla final para repartir mejor los bits bajos.
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    return h >>> 0;
}

function claveDia(fecha: Date): string {
    return [fecha.getFullYear(), fecha.getMonth() + 1, fecha.getDate()].join('-');
}

// Desde esta fecha se encadenan los días para que la ruta nunca se repita dos días seguidos.
const INICIO_SORTEO = new Date(2026, 0, 1);

/**
 * Ruta recomendada del día para una comuna.
 * Cada día se elige al azar (sin seguir un orden fijo) entre las rutas de la comuna,
 * sin repetir la del día anterior. El azar usa una semilla con la fecha local y la comuna:
 * durante el día es la misma para todos y no cambia al recargar la página.
 */
export function obtenerRutaDelDia(listaRutas: Ruta[], comuna: string, fecha: Date = new Date()): Ruta | null {
    if (!listaRutas || listaRutas.length === 0) return null;

    const rutasComuna = listaRutas.filter(r =>
        normalizarTexto(r.comuna) === normalizarTexto(comuna)
    );

    if (rutasComuna.length === 0) return null;
    if (rutasComuna.length === 1) return rutasComuna[0];

    const zona = normalizarTexto(comuna);
    const total = rutasComuna.length;
    const objetivo = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
    const sorteo = (dia: Date) => semilla(`${claveDia(dia)}|${zona}`);

    if (objetivo < INICIO_SORTEO) return rutasComuna[sorteo(objetivo) % total];

    // Día a día: se sortea entre las rutas que no salieron el día anterior.
    let anterior = sorteo(INICIO_SORTEO) % total;
    const dia = new Date(INICIO_SORTEO);
    while (dia < objetivo) {
        dia.setDate(dia.getDate() + 1);
        let indice = sorteo(dia) % (total - 1);
        if (indice >= anterior) indice++;
        anterior = indice;
    }
    return rutasComuna[anterior];
}

/**
 * Filtrado multicriterio por comuna, dificultad, actividad y horas máximas (HU-22).
 */
export function filtrarRutas(listaRutas: Ruta[], filtros: FiltrosRuta = {}): Ruta[] {
    if (!listaRutas) return [];

    return listaRutas.filter(ruta => {
        const coincideComuna = !filtros.comuna ||
            normalizarTexto(ruta.comuna) === normalizarTexto(filtros.comuna);

        const coincideDificultad = !filtros.dificultad ||
            normalizarTexto(ruta.dificultad) === normalizarTexto(filtros.dificultad);

        const coincideActividad = !filtros.tipoActividad ||
            normalizarTexto(ruta.tipoActividad).includes(normalizarTexto(filtros.tipoActividad));

        const coincideHoras = filtros.horasMax === undefined ||
            ruta.horasSenderismo === undefined ||
            ruta.horasSenderismo <= filtros.horasMax;

        return coincideComuna && coincideDificultad && coincideActividad && coincideHoras;
    });
}
