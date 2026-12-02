import type { Ruta } from '../types/ruta';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta } from '../i18n/rutas';
import { puntosDeRuta } from '../utils/puntosRuta';
import Mapa from './Mapa';
import { useTrazado } from '../hooks/useTrazado';

/** Mapa de una ruta con su inicio y su fin. */
function MapaRuta({ ruta }: { ruta: Ruta }) {
    const { idioma, t } = useIdioma();
    const texto = textosRuta(ruta, idioma);
    const { puntos, comuna, conocida } = puntosDeRuta(ruta, texto, t);
    const { trazado, fuente } = useTrazado(ruta);

    return (
        <section className="mapa-de-ruta">
            <h3>{t('extra.routeMap')}</h3>
            <Mapa puntos={puntos} linea={puntos.length > 1} trazado={trazado} />
            {!conocida && <p className="nota-mapa">{t('extra.referencePoint', { city: comuna.nombre })}</p>}
            {puntos.length > 1 && (
                <p className="nota-mapa">
                    <b>A</b> {t('extra.startPlace')} · <b>B</b> {t('extra.endPlace')}.{' '}
                    {fuente === 'datos' ? t('trace.official')
                        : fuente === 'calculado' ? t('trace.calculated')
                        : fuente === 'aproximado' ? t('trace.approximate')
                        : t('extra.lineNote')}
                </p>
            )}
            {conocida && puntos.length === 1 && <p className="nota-mapa">{t('trace.singlePoint')}</p>}
            {ruta.ubicacionAproximada && <p className="nota-mapa">{t('extra.approx')}</p>}
        </section>
    );
}

export default MapaRuta;
