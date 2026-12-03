import { useEffect, useRef, useState } from 'react';
import { consultarPronostico, obtenerDescripcionClima } from '../services/climaApi';
import type { DiaPronostico } from '../services/climaApi';
import { useIdioma } from '../i18n/IdiomaContext';
import { desdeIso, formatearFecha, localeDe } from '../utils/fechas';
import IconoClima from './IconoClima';
import { Trazo } from './Iconos';

function Pronostico({ latitud, longitud }: { latitud: number; longitud: number }) {
    const { idioma, t } = useIdioma();
    const [dias, setDias] = useState<DiaPronostico[] | 'error' | null>(null);
    const lista = useRef<HTMLUListElement>(null);
    const [desplazable, setDesplazable] = useState(false);

    // La lista solo recibe foco con Tab cuando hay días ocultos que desplazar
    // con las flechas; si se ve completa, Tab la salta (BUG-05).
    useEffect(() => {
        const elemento = lista.current;
        if (!elemento) return;
        const medir = () => setDesplazable(elemento.scrollWidth > elemento.clientWidth + 1);
        medir();
        const observador = new ResizeObserver(medir);
        observador.observe(elemento);
        return () => observador.disconnect();
    }, [dias]);

    useEffect(() => {
        let vigente = true;
        setDias(null);
        consultarPronostico(latitud, longitud)
            .then(datos => { if (vigente) setDias(datos); })
            .catch(() => { if (vigente) setDias('error'); });
        return () => { vigente = false; };
    }, [latitud, longitud]);

    if (!Array.isArray(dias)) {
        return <p className="info-clima pronostico-espera">{t(dias === 'error' ? 'weather.unavailable' : 'weather.loading')}</p>;
    }

    // La barra de cada día ubica su rango dentro de las temperaturas de la semana.
    const menor = Math.min(...dias.map(d => d.minima));
    const amplitud = Math.max(1, Math.max(...dias.map(d => d.maxima)) - menor);

    return (
        <ul ref={lista} className="pronostico" tabIndex={desplazable ? 0 : undefined} aria-label={t('extra.forecast')}>
            {dias.map(d => {
                const clave = `weatherCodes.c${d.codigoWmo}`;
                const condicion = t(clave) === clave ? obtenerDescripcionClima(d.codigoWmo) : t(clave);
                return (
                    <li key={d.fecha}>
                        <strong>{formatearFecha(desdeIso(d.fecha), localeDe(idioma), { weekday: 'short', day: 'numeric' })}</strong>
                        <IconoClima codigo={d.codigoWmo} />
                        <span>{condicion}</span>
                        <b>{d.maxima}° / {d.minima}°</b>
                        {d.lluvia !== null && (
                            <small><Trazo nombre="gota" /><span className="sr-only">{t('extra.rain')}: </span>{d.lluvia}%</small>
                        )}
                        <span className="rango" aria-hidden="true">
                            <span style={{
                                left: `${((d.minima - menor) / amplitud) * 100}%`,
                                width: `${((d.maxima - d.minima) / amplitud) * 100}%`
                            }} />
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}

export default Pronostico;
