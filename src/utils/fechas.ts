import type { Ruta } from '../types/ruta';

/** "2026-11-15" + "09:30" -> "domingo, 15 de noviembre de 2026 - 09:30" */
export function formatearInicio(ruta: Ruta, idioma: 'es' | 'en'): string {
    const [año, mes, dia] = ruta.fechaInicio.split('-').map(Number);
    if (!año || !mes || !dia) return ruta.horaInicio;
    const fecha = new Date(año, mes - 1, dia).toLocaleDateString(idioma === 'en' ? 'en-US' : 'es-CL', {
        dateStyle: 'full'
    });
    return `${fecha} - ${ruta.horaInicio}`;
}

/** Fecha de hoy "AAAA-MM-DD" en la hora local del visitante. */
export function hoyLocal(fecha = new Date()): string {
    const dos = (n: number) => String(n).padStart(2, '0');
    return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
}
