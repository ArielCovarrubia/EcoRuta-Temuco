import { useSyncExternalStore } from 'react';

/**
 * Enrutador por "hash" (#/temuco). GitHub Pages solo sirve archivos estáticos,
 * por lo que así cada dirección se puede recargar o compartir sin errores 404.
 */
export interface Ubicacion {
    ruta: string;
    consulta: URLSearchParams;
}

let rutaAnterior: string | null = null;
let hashActual = window.location.hash;

window.addEventListener('hashchange', () => {
    const antes = analizar(hashActual).ruta;
    hashActual = window.location.hash;
    if (analizar(hashActual).ruta !== antes) rutaAnterior = antes;
});

function analizar(hash: string): Ubicacion {
    const [camino, consulta = ''] = hash.replace(/^#/, '').split('?');
    const ruta = '/' + camino.split('/').filter(Boolean).join('/');
    return { ruta, consulta: new URLSearchParams(consulta) };
}

function suscribir(avisar: () => void) {
    window.addEventListener('hashchange', avisar);
    return () => window.removeEventListener('hashchange', avisar);
}

export function useUbicacion(): Ubicacion {
    return analizar(useSyncExternalStore(suscribir, () => window.location.hash));
}

/** Página visitada antes de la actual dentro del sitio (para los enlaces "Volver"). */
export function obtenerRutaAnterior(): string | null {
    return rutaAnterior;
}

/** Cambia los parámetros de la dirección sin agregar una entrada al historial. */
export function reemplazarConsulta(ruta: string, consulta: URLSearchParams): void {
    const texto = consulta.toString();
    const hash = `#${ruta}${texto ? `?${texto}` : ''}`;
    if (hash === window.location.hash) return;
    window.history.replaceState(window.history.state, '', hash);
    hashActual = hash;
}
