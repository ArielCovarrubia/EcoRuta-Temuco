import type { Ruta } from '../types/ruta';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta, traducirValor } from '../i18n/rutas';
import { Trazo } from './Iconos';
import type { NombreTrazo } from './Iconos';

const NIVEL: Record<string, string> = { 'Fácil': 'facil', 'Media': 'media', 'Difícil': 'dificil' };

export const claseNivel = (dificultad: string) => `nivel-${NIVEL[dificultad] ?? 'media'}`;

/** Duración, distancia y horario de una ruta ya redactados en el idioma elegido. */
function useDatos(ruta: Ruta) {
    const { idioma, t } = useIdioma();
    const texto = textosRuta(ruta, idioma);
    const duracion = texto.duracion
        ?? `${ruta.horasSenderismo} ${t(ruta.horasSenderismo === 1 ? 'extra.hour' : 'extra.hours')}`;

    return {
        texto,
        duracion,
        distancia: ruta.distanciaKm > 0 ? `${ruta.distanciaKm} km` : null,
        horario: texto.horario || ruta.horaInicio || t('extra.pending')
    };
}

/** Etiquetas y cifras principales (ventana emergente). */
export function DatosRuta({ ruta }: { ruta: Ruta }) {
    const { t } = useIdioma();
    const d = useDatos(ruta);
    const datos: [string, string, NombreTrazo][] = [
        ['extra.durationTitle', d.duracion, 'cronometro'],
        ['extra.distance', d.distancia ?? t('extra.pending'), 'distancia'],
        ['extra.schedule', d.horario, 'reloj']
    ];

    return (
        <>
            <p className="etiquetas-ruta">
                <span className={`etiqueta ${claseNivel(ruta.dificultad)}`}>
                    <span className="punto-nivel" aria-hidden="true" />
                    {t('modal.difficulty')} {traducirValor(ruta.dificultad, t)}
                </span>
                <span className="etiqueta">
                    <Trazo nombre="montana" />
                    {traducirValor(ruta.tipoActividad, t)}
                </span>
            </p>

            <dl className="datos-ruta">
                {datos.map(([clave, valor, icono]) => (
                    <div key={clave}>
                        <dt><Trazo nombre={icono} />{t(clave)}</dt>
                        <dd>{valor}</dd>
                    </div>
                ))}
            </dl>
        </>
    );
}

/** Los mismos datos en una sola fila (página de la ruta). */
export function FichaDatos({ ruta }: { ruta: Ruta }) {
    const { t } = useIdioma();
    const d = useDatos(ruta);

    return (
        <ul className="ficha-datos">
            <li><Trazo nombre="cronometro" /><span className="sr-only">{t('extra.durationTitle')}: </span>{d.duracion}</li>
            <li className={claseNivel(ruta.dificultad)}>
                <span className="punto-nivel" aria-hidden="true" />
                {t('modal.difficulty')} {traducirValor(ruta.dificultad, t)}
            </li>
            <li><Trazo nombre="montana" />{traducirValor(ruta.tipoActividad, t)}</li>
            <li><Trazo nombre="reloj" /><span className="sr-only">{t('extra.schedule')}: </span>{d.horario}</li>
            <li>
                <Trazo nombre="distancia" />
                {d.distancia
                    ? <><span className="sr-only">{t('extra.distance')}: </span>{d.distancia}</>
                    : t('extra.distancePending')}
            </li>
        </ul>
    );
}

/** Inicio, fin, forma de llegar y atractivos. */
export function RecorridoRuta({ ruta }: { ruta: Ruta }) {
    const { idioma, t } = useIdioma();
    const texto = textosRuta(ruta, idioma);
    const mismoPunto = texto.inicio === texto.fin;

    return (
        <>
            <h3><Trazo nombre="distancia" />{t('extra.itinerary')}</h3>
            <ol className="recorrido">
                {mismoPunto ? (
                    <li><strong>{t('extra.startEnd')}</strong> <span>{texto.inicio}</span></li>
                ) : (
                    <>
                        <li><strong>{t('extra.startPlace')}</strong> <span>{texto.inicio}</span></li>
                        <li className="fin"><strong>{t('extra.endPlace')}</strong> <span>{texto.fin}</span></li>
                    </>
                )}
            </ol>
            {texto.comoLlegar && texto.comoLlegar !== texto.inicio && (
                <p className="como-llegar"><strong>{t('extra.howToGet')}:</strong> {texto.comoLlegar}</p>
            )}

            <h3>{t('extra.attractions')}</h3>
            <ul className="atractivos">
                {texto.atractivos.map(a => <li key={a}>{a}</li>)}
            </ul>
        </>
    );
}

/** Datos esenciales de una ruta tal como se ven en la ventana emergente. */
function ResumenRuta({ ruta }: { ruta: Ruta }) {
    return (
        <div className="resumen-ruta">
            <DatosRuta ruta={ruta} />
            <RecorridoRuta ruta={ruta} />
        </div>
    );
}

export default ResumenRuta;
