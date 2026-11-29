import type { Ruta } from '../types/ruta';
import type { PuntoMapa } from '../components/Mapa';
import type { textosRuta } from '../i18n/rutas';
import { COMUNAS } from './comunas';
import { normalizarTexto, tieneCoordenadas } from './rutas';

type Traducir = (clave: string, variables?: Record<string, string>) => string;

/** Inicio y fin de una ruta para dibujarlos en un mapa. */
export function puntosDeRuta(ruta: Ruta, texto: ReturnType<typeof textosRuta>, t: Traducir) {
    const { ubicacionInicio: inicio, ubicacionFin: fin } = ruta;
    const comuna = COMUNAS.find(c => c.clave === normalizarTexto(ruta.comuna)) ?? COMUNAS[0];
    const conocida = tieneCoordenadas(inicio);
    const unSoloPunto = !conocida || !tieneCoordenadas(fin)
        || (inicio.latitud === fin.latitud && inicio.longitud === fin.longitud);

    const puntos: PuntoMapa[] = !conocida
        ? [{
            latitud: comuna.latitud, longitud: comuna.longitud, marca: '?', referencial: true,
            titulo: texto.nombre, detalle: t('extra.referencePoint', { city: comuna.nombre })
        }]
        : unSoloPunto
            ? [{ ...inicio, marca: '★', titulo: t('extra.startEnd'), detalle: texto.inicio }]
            : [
                { ...inicio, marca: 'A', titulo: t('extra.startPlace'), detalle: texto.inicio },
                { ...fin, marca: 'B', titulo: t('extra.endPlace'), detalle: texto.fin }
            ];

    return { puntos, comuna, conocida };
}
