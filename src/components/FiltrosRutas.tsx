import { useRef } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import { traducirValor } from '../i18n/rutas';
import { Trazo } from './Iconos';

export interface Filtros {
    dificultad: string;
    actividad: string;
    favoritas: boolean;
}

export const SIN_FILTROS: Filtros = { dificultad: '', actividad: '', favoritas: false };

// Lista cerrada de valores (RN-07).
export const DIFICULTADES = ['Fácil', 'Media', 'Difícil'];
export const ACTIVIDADES = ['Senderismo', 'Trekking', 'Cultura y Patrimonio', 'Termas', 'Deportes acuáticos', 'Ciclismo'];

interface Props {
    filtros: Filtros;
    alCambiar: (filtros: Filtros) => void;
}

function FiltrosRutas({ filtros, alCambiar }: Props) {
    const { t } = useIdioma();
    const refDificultad = useRef<HTMLSelectElement>(null);
    const refActividad = useRef<HTMLSelectElement>(null);

    const campos = [
        { id: 'dificultad' as const, etiqueta: 'routes.difficulty', vacio: 'extra.filterDifficulty', opciones: DIFICULTADES, ref: refDificultad },
        { id: 'actividad' as const, etiqueta: 'routes.activityType', vacio: 'extra.filterActivity', opciones: ACTIVIDADES, ref: refActividad }
    ];
    const activos = campos.filter(c => filtros[c.id]);

    return (
        <>
            <form className="formulario-filtros" aria-label={t('a11y.filters')} onSubmit={e => e.preventDefault()}>
                {campos.map(campo => (
                    <div className="grupo-filtro" key={campo.id}>
                        <label htmlFor={`filtro-${campo.id}`} className="sr-only">{t(campo.etiqueta)}</label>
                        <select
                            ref={campo.ref}
                            id={`filtro-${campo.id}`}
                            value={filtros[campo.id]}
                            onChange={e => alCambiar({ ...filtros, [campo.id]: e.target.value })}
                        >
                            {/* Sin elegir nada, la lista muestra su propio nombre. */}
                            <option value="">{t(campo.vacio)}</option>
                            {campo.opciones.map(valor => (
                                <option key={valor} value={valor}>{traducirValor(valor, t)}</option>
                            ))}
                        </select>
                    </div>
                ))}
                <button
                    type="button"
                    id="filtro-favoritas"
                    className="btn-favoritas"
                    aria-pressed={filtros.favoritas}
                    onClick={() => alCambiar({ ...filtros, favoritas: !filtros.favoritas })}
                >
                    <span className="corazon" aria-hidden="true">♥</span>
                    {t('extra.favorites')}
                </button>
                <button type="button" className="btn-limpiar" aria-label={t('routes.clearFilters')} onClick={() => alCambiar(SIN_FILTROS)}>
                    <Trazo nombre="reiniciar" />
                    {t('extra.clear')}
                </button>
            </form>

            {activos.length > 0 && (
                <div className="filtros-activos" role="group" aria-labelledby="filtros-activos-titulo">
                    <span id="filtros-activos-titulo" className="filtros-activos-titulo">{t('routes.activeFilters')}</span>
                    {activos.map(campo => (
                        <span className="chip-filtro" key={campo.id}>
                            <span className="chip-etiqueta">{t(campo.etiqueta)}</span>
                            <span className="chip-valor">{traducirValor(filtros[campo.id], t)}</span>
                            <button
                                type="button"
                                className="chip-quitar"
                                aria-label={`${t('routes.removeFilter')} ${t(campo.etiqueta)} ${traducirValor(filtros[campo.id], t)}`}
                                onClick={() => {
                                    alCambiar({ ...filtros, [campo.id]: '' });
                                    campo.ref.current?.focus();
                                }}
                            >
                                <span aria-hidden="true">×</span>
                            </button>
                        </span>
                    ))}
                </div>
            )}
        </>
    );
}

export default FiltrosRutas;
