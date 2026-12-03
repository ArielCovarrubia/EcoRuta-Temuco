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

// Nombres de días y meses de los dos idiomas del sitio. Escribir las fechas con ellos evita
// usar Intl (toLocaleDateString), que en la primera llamada carga los datos del idioma y frena
// la página. Dan el mismo texto que Intl en es-CL y en-US (ver tests/rutas.test.ts).
const NOMBRES = {
    es: {
        dias: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
        diasCortos: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
        meses: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
    },
    en: {
        dias: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        diasCortos: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        meses: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    }
} as const;

/** "sábado" / "Saturday"; con corto = true, "sáb" / "Sat". */
export function diaSemana(fecha: Date, idioma: 'es' | 'en', corto = false): string {
    const n = NOMBRES[idioma];
    return (corto ? n.diasCortos : n.dias)[fecha.getDay()];
}

/** "diciembre de 2026" / "December 2026" */
export function mesYAño(fecha: Date, idioma: 'es' | 'en'): string {
    const mes = NOMBRES[idioma].meses[fecha.getMonth()];
    return idioma === 'en' ? `${mes} ${fecha.getFullYear()}` : `${mes} de ${fecha.getFullYear()}`;
}

/** "sáb 5" / "5 Sat" */
export function diaCorto(fecha: Date, idioma: 'es' | 'en'): string {
    const dia = diaSemana(fecha, idioma, true);
    return idioma === 'en' ? `${fecha.getDate()} ${dia}` : `${dia} ${fecha.getDate()}`;
}

/** "sábado, 5 de diciembre de 2026" / "Saturday, December 5, 2026" */
export function fechaCompleta(fecha: Date, idioma: 'es' | 'en'): string {
    const dia = diaSemana(fecha, idioma);
    const mes = NOMBRES[idioma].meses[fecha.getMonth()];
    return idioma === 'en'
        ? `${dia}, ${mes} ${fecha.getDate()}, ${fecha.getFullYear()}`
        : `${dia}, ${fecha.getDate()} de ${mes} de ${fecha.getFullYear()}`;
}

/** Fecha y hora cortas: "05-12-26, 10:30 p. m." / "12/5/26, 10:30 PM" */
export function fechaHoraCorta(fecha: Date, idioma: 'es' | 'en'): string {
    const dos = (n: number) => String(n).padStart(2, '0');
    const año = dos(fecha.getFullYear() % 100);
    const hora = `${fecha.getHours() % 12 || 12}:${dos(fecha.getMinutes())}`;
    const tarde = fecha.getHours() >= 12;
    return idioma === 'en'
        ? `${fecha.getMonth() + 1}/${fecha.getDate()}/${año}, ${hora} ${tarde ? 'PM' : 'AM'}`
        : `${dos(fecha.getDate())}-${dos(fecha.getMonth() + 1)}-${año}, ${hora} ${tarde ? 'p. m.' : 'a. m.'}`;
}

/** "2026-12-05" -> "sábado, 5 de diciembre de 2026" */
export function fechaLarga(iso: string, idioma: 'es' | 'en'): string {
    return fechaCompleta(desdeIso(iso), idioma);
}
