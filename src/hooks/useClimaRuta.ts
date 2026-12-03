import type { Ruta } from '../types/ruta';
import { COMUNAS } from '../utils/comunas';
import { normalizarTexto, tieneCoordenadas } from '../utils/rutas';
import { useClima } from './useClima';

/** Clima en el punto de inicio de una ruta; sin coordenadas, el de su comuna. */
export function useClimaRuta(ruta: Ruta, activo = true) {
    const comuna = COMUNAS.find(c => c.clave === normalizarTexto(ruta.comuna)) ?? COMUNAS[0];
    const propia = tieneCoordenadas(ruta.ubicacionInicio);
    const { latitud, longitud } = propia ? ruta.ubicacionInicio : comuna;
    const clima = useClima({ latitud, longitud, nombre: propia ? ruta.ubicacionInicio.nombre : comuna.nombre }, activo);

    return { clima, latitud, longitud, comuna, propia };
}
