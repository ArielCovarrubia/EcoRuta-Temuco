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

const formatos = new Map<string, Intl.DateTimeFormat>();

/**
 * Igual que fecha.toLocaleDateString(locale, opciones), pero reutiliza el formateador:
 * crear uno nuevo en cada llamada es lento (el calendario formatea más de 30 fechas).
 */
export function formatearFecha(fecha: Date, locale: string, opciones: Intl.DateTimeFormatOptions): string {
    const clave = `${locale}|${JSON.stringify(opciones)}`;
    let formato = formatos.get(clave);
    if (!formato) {
        formato = new Intl.DateTimeFormat(locale, opciones);
        formatos.set(clave, formato);
    }
    return formato.format(fecha);
}

/** "2026-12-05" -> "sábado, 5 de diciembre de 2026" */
export function fechaLarga(iso: string, idioma: 'es' | 'en'): string {
    return formatearFecha(desdeIso(iso), localeDe(idioma), { dateStyle: 'full' });
}
