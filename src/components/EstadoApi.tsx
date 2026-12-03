import { useRutas } from '../context/RutasContext';
import { useIdioma } from '../i18n/IdiomaContext';

/** Avisa solo cuando las rutas no vienen de la API (respaldo local o reintento, RN-05). */
function EstadoApi() {
    const { rutas, origen, cargando, reintentando } = useRutas();
    const { t } = useIdioma();

    if (cargando) {
        return <p role="status" className="mensaje-cargando-api">{t('extra.loadingRoutes')}</p>;
    }
    // Con la API conectada (o mientras se espera su respuesta) no se muestra nada.
    if (origen !== 'respaldo') return null;

    return (
        <div className="contenedor-badge-api" role="status">
            <span className="badge-api-respaldo">
                <span aria-hidden="true">🟡</span>{' '}
                {t('extra.apiFallback', { n: rutas.length })}
            </span>
            {reintentando && <p>{t('extra.apiRetry')}</p>}
        </div>
    );
}

export default EstadoApi;
