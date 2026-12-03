import type { Ruta } from '../types/ruta';
import type { Idioma, Traducir } from './IdiomaContext';
import rutasEn from './rutas.en.json';

interface TextoRuta {
    name?: string;
    brief: string;
    full: string;
    attractions: string[];
    highlight?: string;
    schedule?: string;
    duration?: string;
    location?: string;
    warnings?: string[];
    gear?: string[];
}

const CLAVES_VALORES: Record<string, string> = {
    'Fácil': 'routes.easy',
    'Media': 'routes.medium',
    'Difícil': 'routes.hard',
    'Senderismo': 'routes.hiking',
    'Trekking': 'routes.trekking',
    'Cultura y Patrimonio': 'extra.heritage',
    'Termas': 'extra.thermal',
    'Deportes acuáticos': 'extra.water',
    'Ciclismo': 'extra.cycling'
};

export function traducirValor(valor: string, t: Traducir): string {
    const clave = CLAVES_VALORES[valor];
    return clave ? t(clave) : valor;
}

/** Textos de una ruta en el idioma activo. La API entrega el contenido en español. */
export function textosRuta(ruta: Ruta, idioma: Idioma) {
    const en = idioma === 'en'
        ? (rutasEn as Record<string, TextoRuta>)[ruta.nombre]
        : undefined;
    const nombre = en?.name ?? ruta.nombre;

    return {
        nombre,
        breve: en?.brief ?? ruta.descripcionBreve,
        completa: en?.full ?? ruta.descripcionCompleta,
        atractivos: en?.attractions ?? ruta.atractivos,
        horario: en?.schedule ?? ruta.horario,
        destacado: en?.highlight ?? ruta.destacado,
        duracion: en?.duration ?? ruta.duracion,
        comoLlegar: en?.location ?? ruta.comoLlegar,
        advertencias: en?.warnings ?? ruta.advertencias ?? [],
        equipamiento: en?.gear ?? ruta.equipamiento ?? [],
        // Si el punto se llama igual que "cómo llegar", también se muestra traducido.
        inicio: ruta.ubicacionInicio.nombre === ruta.comoLlegar && en?.location ? en.location : ruta.ubicacionInicio.nombre,
        fin: ruta.ubicacionFin.nombre === ruta.comoLlegar && en?.location ? en.location : ruta.ubicacionFin.nombre,
        alt: idioma === 'en' ? nombre : ruta.altImagen || ruta.nombre
    };
}
