import type { Ruta } from '../types/ruta';
import { useIdioma } from '../i18n/IdiomaContext';
import { useClimaRuta } from '../hooks/useClimaRuta';
import { formatearFecha, localeDe } from '../utils/fechas';
import IconoClima from './IconoClima';
import Pronostico from './Pronostico';
import { Trazo } from './Iconos';

/** Panel ancho de la página de una ruta: tiempo actual y pronóstico de 7 días. */
function ClimaSemanal({ ruta }: { ruta: Ruta }) {
    const { idioma, t } = useIdioma();
    const { clima, latitud, longitud, comuna, propia } = useClimaRuta(ruta);

    let ahora = <p className="clima-ahora">{t(clima.tipo === 'error' ? 'weather.unavailable' : 'weather.loading')}</p>;
    if (clima.tipo === 'datos') {
        const { temperatura, humedad, sensacionTermica, viento, codigoWmo, hora, condicion } = clima.datos;
        const clave = `weatherCodes.c${codigoWmo}`;
        const actualizacion = formatearFecha(new Date(hora), localeDe(idioma), { dateStyle: 'short', timeStyle: 'short' });

        ahora = (
            <div className="clima-ahora">
                <p className="clima-principal">
                    <IconoClima codigo={codigoWmo} />
                    <span><strong>{t('extra.currentWeather')}:</strong> {temperatura} °C · {t(clave) === clave ? condicion : t(clave)}</span>
                </p>
                <p><Trazo nombre="viento" />{t('weather.wind')}: {viento} km/h</p>
                <p><Trazo nombre="gota" />{t('weather.humidity')}: {humedad}%</p>
                <p><Trazo nombre="sol" />{t('weather.feelsLike')}: {sensacionTermica} °C</p>
                <p className="clima-hora">{t('weather.updated')}: {actualizacion}</p>
            </div>
        );
    }

    return (
        <section className="clima-semanal" aria-labelledby="titulo-pronostico">
            <h3 id="titulo-pronostico">{t('extra.forecast')}</h3>
            {ahora}
            <Pronostico latitud={latitud} longitud={longitud} />
            {!propia && <p className="nota-mapa">{t('extra.cityWeather', { city: comuna.nombre })}</p>}
        </section>
    );
}

export default ClimaSemanal;
