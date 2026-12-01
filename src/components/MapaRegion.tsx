import { useRutas } from '../context/RutasContext';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta } from '../i18n/rutas';
import { COMUNAS } from '../utils/comunas';
import { normalizarTexto, tieneCoordenadas } from '../utils/rutas';
import araucania from '../utils/araucania.json';
import Mapa from './Mapa';
import type { PuntoMapa } from './Mapa';

const CONTORNO = araucania.contorno as [number, number][];

/** Mapa de La Araucanía con el borde de la región y un punto por cada ruta publicada. */
function MapaRegion() {
    const { idioma, t } = useIdioma();
    const { rutas, cargando } = useRutas();
    const separacion: Record<string, number> = {};

    const puntos: PuntoMapa[] = rutas.map((ruta, i) => {
        const texto = textosRuta(ruta, idioma);
        const conocida = tieneCoordenadas(ruta.ubicacionInicio);
        const comuna = COMUNAS.find(c => normalizarTexto(c.nombre) === normalizarTexto(ruta.comuna)) ?? COMUNAS[0];
        // Sin ubicación: se usa el centro de su comuna, separando un poco cada punto.
        const n = separacion[comuna.clave] = (separacion[comuna.clave] ?? -1) + 1;
        const lugar = conocida
            ? ruta.ubicacionInicio
            : { latitud: comuna.latitud, longitud: comuna.longitud + 0.004 * n };

        return {
            latitud: lugar.latitud,
            longitud: lugar.longitud,
            marca: String(i + 1),
            titulo: texto.nombre,
            detalle: conocida ? `${ruta.comuna} · ${texto.inicio}` : t('extra.referencePoint', { city: comuna.nombre }),
            referencial: !conocida,
            enlace: { href: `#/ruta/${ruta.id}`, texto: t('extra.viewRoute') }
        };
    });

    return (
        <div className="mapa-region">
            {cargando && puntos.length === 0
                ? <p className="mensaje-estado mensaje-cargando">{t('routes.loading')}</p>
                : <Mapa puntos={puntos} contorno={CONTORNO} forma="pin" />}
            {puntos.length > 0 && (
                <p className="mapa-region-leyenda">
                    <span className="leyenda-borde" aria-hidden="true" />
                    {t('info.mapLegend', { n: puntos.length })}
                </p>
            )}
        </div>
    );
}

export default MapaRegion;
