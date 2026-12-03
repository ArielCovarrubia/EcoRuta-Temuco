import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

/**
 * true desde que el elemento se acerca a la pantalla (y queda así). Sirve para pedir datos
 * de lo que el visitante va a ver, no de toda la página al mismo tiempo.
 * Con observar = false todavía no se mira (por ejemplo, mientras la página no tiene su alto final).
 */
export function useVisible(ref: RefObject<Element | null>, observar = true, margen = '200px'): boolean {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const elemento = ref.current;
        if (visible || !observar || !elemento) return;
        if (typeof IntersectionObserver === 'undefined') {
            setVisible(true);
            return;
        }
        const observador = new IntersectionObserver(entradas => {
            if (entradas.some(e => e.isIntersecting)) {
                setVisible(true);
                observador.disconnect();
            }
        }, { rootMargin: margen });
        observador.observe(elemento);
        return () => observador.disconnect();
    }, [ref, observar, margen, visible]);

    return visible;
}
