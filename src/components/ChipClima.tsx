import type { EstadoClima } from '../hooks/useClima';
import { useIdioma } from '../i18n/IdiomaContext';
import IconoClima from './IconoClima';

/** Resumen del clima sobre una foto: temperatura y condición. */
function ChipClima({ clima }: { clima: EstadoClima }) {
    const { t } = useIdioma();

    if (clima.tipo === 'consultando') return null;
    if (clima.tipo === 'error') return <span className="chip-clima">{t('extra.weatherShortError')}</span>;

    const { temperatura, codigoWmo, condicion } = clima.datos;
    const clave = `weatherCodes.c${codigoWmo}`;
    const traducida = t(clave);

    return (
        <span className="chip-clima">
            <IconoClima codigo={codigoWmo} />
            <span className="sr-only">{t('weather.title')}: </span>
            {temperatura} °C · {traducida === clave ? condicion : traducida}
        </span>
    );
}

export default ChipClima;
