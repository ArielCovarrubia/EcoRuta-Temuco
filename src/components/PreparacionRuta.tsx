import { useEffect, useState } from 'react';
import type { Ruta } from '../types/ruta';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta } from '../i18n/rutas';
import { Trazo } from './Iconos';

const clave = (id: number) => `ecoruta-checklist-${id}`;

/** Marcas guardadas en este navegador; si el almacenamiento no está disponible, se empieza en blanco. */
function leerMarcas(id: number): string[] {
    try {
        const guardado = JSON.parse(localStorage.getItem(clave(id)) || '[]');
        return Array.isArray(guardado) ? guardado.filter(x => typeof x === 'string') : [];
    } catch {
        return [];
    }
}

/** Aviso corto para tarjetas y ventanas: solo aparece si la ruta exige equipo especial. */
export function AvisoEquipo({ ruta }: { ruta: Ruta }) {
    const { t } = useIdioma();
    if (!ruta.equipoEspecial) return null;
    return (
        <p className="aviso-equipo-corto">
            <Trazo nombre="mochila" />{t('prep.specialShort')}
        </p>
    );
}

/** "Antes de ir": advertencias de seguridad y checklist de equipamiento de la ruta. */
function PreparacionRuta({ ruta, plegable = false }: { ruta: Ruta; plegable?: boolean }) {
    const { idioma, t } = useIdioma();
    const { advertencias, equipamiento } = textosRuta(ruta, idioma);
    // Las marcas se guardan por posición del elemento, así sirven en ambos idiomas.
    const [marcas, setMarcas] = useState<string[]>(() => leerMarcas(ruta.id));

    useEffect(() => {
        try {
            localStorage.setItem(clave(ruta.id), JSON.stringify(marcas));
        } catch {
            // Sin almacenamiento la checklist funciona igual durante la visita.
        }
    }, [ruta.id, marcas]);

    if (advertencias.length === 0 && equipamiento.length === 0) return null;

    const listos = equipamiento.filter((_, i) => marcas.includes(String(i))).length;
    const alternar = (i: number) => {
        const k = String(i);
        setMarcas(m => (m.includes(k) ? m.filter(x => x !== k) : [...m, k]));
    };
    const listaAdvertencias = (
        <ul>
            {advertencias.map(a => <li key={a}>{a}</li>)}
        </ul>
    );
    const checklist = (clase?: string) => (
        <fieldset className={clase}>
            <legend className={plegable ? 'sr-only' : undefined}>{t('prep.checklist')}</legend>
            <ul>
                {equipamiento.map((item, i) => (
                    <li key={item}>
                        <label>
                            <input
                                type="checkbox"
                                checked={marcas.includes(String(i))}
                                onChange={() => alternar(i)}
                            />
                            <span>{item}</span>
                        </label>
                    </li>
                ))}
            </ul>
            <div className="checklist-pie">
                <p aria-live="polite">
                    {listos === equipamiento.length
                        ? <><Trazo nombre="visto" />{t('prep.ready')}</>
                        : t('prep.progress', { done: listos, total: equipamiento.length })}
                </p>
                {listos > 0 && (
                    <button type="button" className="btn-reiniciar-checklist" onClick={() => setMarcas([])}>
                        <Trazo nombre="reiniciar" />{t('prep.reset')}
                    </button>
                )}
            </div>
        </fieldset>
    );
    const idTitulo = `preparacion-${ruta.id}`;

    return (
        <section className="preparacion-ruta" aria-labelledby={idTitulo}>
            <h3 id={idTitulo}>{t('prep.title')}</h3>

            {ruta.equipoEspecial && (
                <p className="aviso-equipo" role="note">
                    <Trazo nombre="mochila" />
                    <span>{t('prep.special')}</span>
                </p>
            )}

            {advertencias.length > 0 && (plegable ? (
                // Las rutas con equipo especial (volcán, glaciar…) muestran las advertencias abiertas.
                <details className="advertencias-ruta plegable" open={ruta.equipoEspecial}>
                    <summary>
                        <Trazo nombre="alerta" />{t('prep.warnings')}
                        <span className="plegable-cuenta">{advertencias.length}</span>
                    </summary>
                    {listaAdvertencias}
                </details>
            ) : (
                <div className="advertencias-ruta" role="note" aria-label={t('prep.warnings')}>
                    <h4><Trazo nombre="alerta" />{t('prep.warnings')}</h4>
                    {listaAdvertencias}
                </div>
            ))}

            {equipamiento.length > 0 && (plegable ? (
                <details className="checklist-equipo plegable">
                    <summary>
                        <Trazo nombre="mochila" />{t('prep.checklist')}
                        <span className="plegable-cuenta">{listos}/{equipamiento.length}</span>
                    </summary>
                    {checklist()}
                </details>
            ) : (
                checklist('checklist-equipo')
            ))}
        </section>
    );
}

export default PreparacionRuta;
