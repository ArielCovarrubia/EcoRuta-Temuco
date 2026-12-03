import type { Ruta } from '../types/ruta';
import { useIdioma } from '../i18n/IdiomaContext';
import { useClimaRuta } from '../hooks/useClimaRuta';
import ChipClima from './ChipClima';
import InfoClima from './InfoClima';

/** Clima de la ruta sobre la foto de la ventana: un chip que se despliega con el detalle. */
function ClimaRuta({ ruta }: { ruta: Ruta }) {
    const { t } = useIdioma();
    const { clima, comuna, propia } = useClimaRuta(ruta);

    if (clima.tipo === 'consultando') return null;
    if (clima.tipo === 'error') return <div className="clima-foto"><ChipClima clima={clima} /></div>;

    return (
        <details className="clima-foto">
            <summary title={t('weather.title')}>
                <ChipClima clima={clima} />
            </summary>
            <div className="clima-foto-panel">
                <InfoClima clima={clima} />
                {!propia && <p className="nota-mapa">{t('extra.cityWeather', { city: comuna.nombre })}</p>}
            </div>
        </details>
    );
}

export default ClimaRuta;
