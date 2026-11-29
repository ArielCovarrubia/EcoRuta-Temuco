import type { Ruta } from '../types/ruta';
import { useIdioma } from '../i18n/IdiomaContext';
import { useClimaRuta } from '../hooks/useClimaRuta';
import InfoClima from './InfoClima';

/** Clima actual de una ruta dentro de su ventana emergente. */
function ClimaRuta({ ruta }: { ruta: Ruta }) {
    const { t } = useIdioma();
    const { clima, comuna, propia } = useClimaRuta(ruta);

    return (
        <section className="clima-de-ruta">
            <InfoClima clima={clima} />
            {!propia && <p className="nota-mapa">{t('extra.cityWeather', { city: comuna.nombre })}</p>}
        </section>
    );
}

export default ClimaRuta;
