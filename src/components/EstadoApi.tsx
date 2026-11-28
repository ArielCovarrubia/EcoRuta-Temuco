import { useRutas } from '../context/RutasContext';
import { useIdioma } from '../i18n/IdiomaContext';

/** Insignia que informa el origen de los datos (RN-05). */
function EstadoApi() {
    const { rutas, origen, cargando, reintentando } = useRutas();
    const { t } = useIdioma();

    if (cargando) {
        return <p role="status" className="mensaje-cargando-api">{t('extra.loadingRoutes')}</p>;
    }
    const conectada = origen === 'api';

    return (
        <div className="contenedor-badge-api" role="status">
            <span className={conectada ? 'badge-api-conectada' : 'badge-api-respaldo'}>
                <span aria-hidden="true">{conectada ? '🟢' : '🟡'}</span>{' '}
                {t(conectada ? 'extra.apiConnected' : 'extra.apiFallback', { n: rutas.length })}
            </span>
            {reintentando && <p>{t('extra.apiRetry')}</p>}
        </div>
    );
}

export default EstadoApi;
