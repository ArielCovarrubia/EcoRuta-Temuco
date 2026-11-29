export type EstadoPuntaje = 'aprobado' | 'pendiente de revisión' | 'rechazado';

/** Sistema de 12 puntos (RN-02). */
export function calcularPuntaje(valores: number[]): { total: number; estado: EstadoPuntaje } {
    const total = valores.reduce((suma, valor) => suma + valor, 0);
    const estado = total >= 8 ? 'aprobado' : total >= 5 ? 'pendiente de revisión' : 'rechazado';
    return { total, estado };
}
