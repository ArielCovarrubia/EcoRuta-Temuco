import { useEffect, useState } from 'react';

const CONSULTA_ESCRITORIO = '(hover: hover) and (pointer: fine)';

/**
 * true en equipos con mouse (escritorio). Ahí los enlaces tel: y mailto: suelen
 * fallar porque no hay una aplicación asociada, así que se ofrece copiar el dato.
 */
export function useEscritorio(): boolean {
    const [escritorio, setEscritorio] = useState(() => window.matchMedia(CONSULTA_ESCRITORIO).matches);

    useEffect(() => {
        const consulta = window.matchMedia(CONSULTA_ESCRITORIO);
        const actualizar = () => setEscritorio(consulta.matches);
        consulta.addEventListener('change', actualizar);
        return () => consulta.removeEventListener('change', actualizar);
    }, []);

    return escritorio;
}
