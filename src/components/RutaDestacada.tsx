import type { Ruta } from '../types/ruta';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta, traducirValor } from '../i18n/rutas';
import { useClimaRuta } from '../hooks/useClimaRuta';
import { formatearFecha, localeDe } from '../utils/fechas';
import BotonFavorito from './BotonFavorito';
import ChipClima from './ChipClima';
import Imagen from './Imagen';
import { Trazo } from './Iconos';
import { claseNivel } from './ResumenRuta';

/** Ruta recomendada del día: datos a la izquierda y foto a la derecha, sobre el banner. */
function RutaDestacada({ ruta }: { ruta: Ruta }) {
    const { idioma, t } = useIdioma();
    const texto = textosRuta(ruta, idioma);
    const { clima } = useClimaRuta(ruta);

    const duracion = texto.duracion
        ?? `${ruta.horasSenderismo} ${t(ruta.horasSenderismo === 1 ? 'extra.hour' : 'extra.hours')}`;

    // El aviso sale del horario publicado; no informa el estado real del sendero.
    const dias = ruta.dias?.length ? ruta.dias : [0, 1, 2, 3, 4, 5, 6];
    const hoy = new Date();
    const faltan = [0, 1, 2, 3, 4, 5, 6].find(n => dias.includes((hoy.getDay() + n) % 7)) ?? 0;
    const proxima = formatearFecha(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + faltan), localeDe(idioma), { weekday: 'long' });
    const aviso = !ruta.horarios?.length && texto.horario
        ? texto.horario
        : faltan === 0 ? t('extra.departsToday') : t('extra.nextDeparture', { day: proxima });

    return (
        <section className="destacado" aria-labelledby="titulo-destacado">
            {/* div y no <article>: así el <h2> encabeza la sección (W3C: "Section lacks heading"). */}
            <div className="destacado-panel">
                <div className="destacado-tarjeta">
                    <h2 id="titulo-destacado"><Trazo nombre="destello" />{t('routes.recommended')}</h2>
                    <h3>{texto.nombre}</h3>
                    <p className="destacado-lugar">{texto.inicio}</p>
                    <ul className="destacado-datos">
                        <li className={claseNivel(ruta.dificultad)}>
                            <span className="punto-nivel" aria-hidden="true" />
                            <span className="sr-only">{t('modal.difficulty')} </span>
                            {traducirValor(ruta.dificultad, t)}
                            {ruta.distanciaKm > 0 && ` · ${ruta.distanciaKm} km`}
                        </li>
                        <li><Trazo nombre="cronometro" /><span className="sr-only">{t('extra.durationTitle')}: </span>{duracion}</li>
                    </ul>
                    <p className="destacado-resumen">{texto.breve}</p>
                    <p className="destacado-aviso"><Trazo nombre={faltan === 0 ? 'visto' : 'reloj'} />{aviso}</p>
                    <a href={`#/ruta/${ruta.id}`} className="destacado-boton">{t('extra.viewAndBook')}</a>
                </div>
                <div className="destacado-foto">
                    <Imagen className="destacado-fondo" camino={ruta.imagen} alt={texto.alt} sizes="(min-width: 768px) 800px, 100vw" prioridad />
                    <div className="destacado-esquina">
                        <ChipClima clima={clima} />
                        <BotonFavorito id={ruta.id} className="destacado-favorito" />
                    </div>
                </div>
            </div>
        </section>
    );
}

export default RutaDestacada;
