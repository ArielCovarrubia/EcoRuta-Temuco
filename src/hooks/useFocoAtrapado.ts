import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

const ENFOCABLES = 'a[href], summary, button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])';

/** Mantiene el foco dentro de una ventana abierta, cierra con Escape y lo devuelve al salir (RN-04). */
export function useFocoAtrapado(
    contenedor: RefObject<HTMLElement | null>,
    activo: boolean,
    alCerrar: () => void
): void {
    const cerrar = useRef(alCerrar);
    cerrar.current = alCerrar;

    useEffect(() => {
        if (!activo) return;
        const previo = document.activeElement as HTMLElement | null;
        const visibles = () => Array.from(
            contenedor.current?.querySelectorAll<HTMLElement>(ENFOCABLES) ?? []
        ).filter(e => e.offsetParent !== null);

        // Espera un cuadro para que el panel ya sea visible.
        const cuadro = requestAnimationFrame(() => visibles()[0]?.focus());

        function teclado(evento: KeyboardEvent) {
            if (evento.key === 'Escape') {
                evento.preventDefault();
                cerrar.current();
                return;
            }
            if (evento.key !== 'Tab') return;
            const elementos = visibles();
            if (!elementos.length) return;
            const primero = elementos[0];
            const ultimo = elementos[elementos.length - 1];
            const fuera = !contenedor.current?.contains(document.activeElement);

            if (evento.shiftKey && (fuera || document.activeElement === primero)) {
                evento.preventDefault();
                ultimo.focus();
            } else if (!evento.shiftKey && (fuera || document.activeElement === ultimo)) {
                evento.preventDefault();
                primero.focus();
            }
        }

        document.addEventListener('keydown', teclado);
        return () => {
            cancelAnimationFrame(cuadro);
            document.removeEventListener('keydown', teclado);
            previo?.focus();
        };
    }, [activo, contenedor]);
}
