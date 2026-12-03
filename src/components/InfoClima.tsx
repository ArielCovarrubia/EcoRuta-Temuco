import type { EstadoClima } from '../hooks/useClima';
import { useIdioma } from '../i18n/IdiomaContext';
import { Trazo } from './Iconos';
import { formatearFecha, localeDe } from '../utils/fechas';

function InfoClima({ clima }: { clima: EstadoClima }) {
    const { idioma, t } = useIdioma();

    if (clima.tipo !== 'datos') {
        return (
            <div className="info-clima">
                {t(clima.tipo === 'error' ? 'weather.unavailable' : 'weather.loading')}
            </div>
        );
    }

    const { temperatura, humedad, sensacionTermica, viento, codigoWmo, hora, condicion } = clima.datos;
    const claveCondicion = `weatherCodes.c${codigoWmo}`;
    const traducida = t(claveCondicion);
    const actualizacion = formatearFecha(new Date(hora), localeDe(idioma), { dateStyle: 'short', timeStyle: 'short' });

    const filas: [string, string][] = [
        ['weather.temperature', `${temperatura} °C`],
        ['weather.condition', traducida === claveCondicion ? condicion : traducida],
        ['weather.feelsLike', `${sensacionTermica} °C`],
        ['weather.humidity', `${humedad}%`],
        ['weather.wind', `${viento} km/h`],
        ['weather.updated', actualizacion]
    ];

    return (
        <div className="info-clima">
            <h4><Trazo nombre="sol" />{t('weather.title')}</h4>
            {filas.map(([clave, valor]) => (
                <p key={clave}><strong>{t(clave)}:</strong> {valor}</p>
            ))}
        </div>
    );
}

export default InfoClima;
