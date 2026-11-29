/** Fecha "AAAA-MM-DD" en la hora local del visitante. */
export function hoyLocal(fecha = new Date()): string {
    const dos = (n: number) => String(n).padStart(2, '0');
    return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
}

/** Interpreta "AAAA-MM-DD" como día local (new Date(texto) lo tomaría como UTC). */
export function desdeIso(iso: string): Date {
    const [año, mes, dia] = iso.split('-').map(Number);
    return new Date(año, mes - 1, dia);
}

export function mañanaLocal(ahora = new Date()): string {
    return hoyLocal(new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1));
}

export function localeDe(idioma: 'es' | 'en'): string {
    return idioma === 'en' ? 'en-US' : 'es-CL';
}

/** "2026-12-05" -> "sábado, 5 de diciembre de 2026" */
export function fechaLarga(iso: string, idioma: 'es' | 'en'): string {
    return desdeIso(iso).toLocaleDateString(localeDe(idioma), { dateStyle: 'full' });
}
