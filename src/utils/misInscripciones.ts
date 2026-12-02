/**
 * Comprobantes de inscripción guardados en este navegador (BUG-08).
 * Solo se guardan los datos de la reserva; el correo y el teléfono no,
 * y la API no expone el listado de inscripciones (RN-08).
 */
export interface Comprobante {
    codigo: string;
    id: number;
    rutaId: number;
    ruta: string;
    fechaSalida: string;
    horaSalida: string;
    cupos: number;
    fechaRegistro: string;
}

const CLAVE = 'misInscripciones';
export const CAMBIO_INSCRIPCIONES = 'ecoruta:inscripciones';

/** Código de reserva legible: ECO-AAMMDD-ID (fecha de registro + número de inscripción). */
export function crearCodigo(id: number, fechaRegistro: string): string {
    const fecha = new Date(fechaRegistro);
    const valida = Number.isNaN(fecha.getTime()) ? new Date() : fecha;
    const aammdd = [valida.getFullYear() % 100, valida.getMonth() + 1, valida.getDate()]
        .map(n => String(n).padStart(2, '0'))
        .join('');
    return `ECO-${aammdd}-${String(id).padStart(3, '0')}`;
}

export function leerComprobantes(): Comprobante[] {
    try {
        const datos: unknown = JSON.parse(localStorage.getItem(CLAVE) || '[]');
        return Array.isArray(datos) ? datos.filter((c): c is Comprobante => typeof c?.codigo === 'string') : [];
    } catch {
        return [];
    }
}

function escribir(lista: Comprobante[]): void {
    try {
        localStorage.setItem(CLAVE, JSON.stringify(lista));
    } catch {
        // Navegador sin almacenamiento (modo privado estricto): el comprobante se ve igual en pantalla.
    }
    window.dispatchEvent(new Event(CAMBIO_INSCRIPCIONES));
}

export function guardarComprobante(comprobante: Comprobante): void {
    escribir([comprobante, ...leerComprobantes().filter(c => c.codigo !== comprobante.codigo)]);
}

export function borrarComprobante(codigo: string): void {
    escribir(leerComprobantes().filter(c => c.codigo !== codigo));
}
