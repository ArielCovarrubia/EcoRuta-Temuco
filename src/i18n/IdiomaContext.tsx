import { createContext, useContext } from 'react';
import idiomas from '../../data/idiomas.json';
import textos from './textos.json';

export type Idioma = 'es' | 'en';

export type Traducir = (clave: string, valores?: Record<string, string | number>) => string;

function buscar(origen: unknown, clave: string): string | undefined {
    let valor: unknown = origen;
    for (const parte of clave.split('.')) {
        if (typeof valor !== 'object' || valor === null) return undefined;
        valor = (valor as Record<string, unknown>)[parte];
    }
    return typeof valor === 'string' ? valor : undefined;
}

/** Texto de data/idiomas.json (o textos.json); undefined si la clave no existe. */
export function buscarTraduccion(idioma: Idioma, clave: string): string | undefined {
    return buscar(idiomas[idioma], clave) ?? buscar(textos[idioma], clave);
}

export function crearTraductor(idioma: Idioma): Traducir {
    return (clave, valores = {}) => {
        let texto = buscarTraduccion(idioma, clave) ?? buscarTraduccion('es', clave) ?? clave;
        for (const [nombre, valor] of Object.entries(valores)) {
            texto = texto.replace(`{${nombre}}`, () => String(valor));
        }
        return texto;
    };
}

export const IdiomaContext = createContext<{ idioma: Idioma; t: Traducir }>({
    idioma: 'es',
    t: crearTraductor('es')
});

export const useIdioma = () => useContext(IdiomaContext);
