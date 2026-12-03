import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import { useTitulo } from '../hooks/useTitulo';
import { obtenerRutaAnterior } from '../router';
import ComprobanteInscripcion from '../components/ComprobanteInscripcion';
import IlustracionMochila from '../components/IlustracionMochila';
import DatoCopiable from '../components/DatoCopiable';
import { Trazo } from '../components/Iconos';
import { CONTACTO, ENLACE_CORREO, ENLACE_TELEFONO } from '../utils/contacto';
import { borrarComprobante, CAMBIO_INSCRIPCIONES, leerComprobantes } from '../utils/misInscripciones';
import type { Comprobante } from '../utils/misInscripciones';
// Estilos de las páginas de información: se descargan con la primera página o componente que los usa.
import '../styles/paginas-info.css';

const FORMATO_CODIGO = /^ECO-\d{6}-\d{3,}$/;

/** Inscripciones hechas desde este navegador, con su código de reserva (BUG-08). */
function MisInscripciones() {
    const { t } = useIdioma();
    const anterior = obtenerRutaAnterior();
    const [lista, setLista] = useState(leerComprobantes);
    const [codigo, setCodigo] = useState('');
    const [consulta, setConsulta] = useState<{ error?: string; encontrado?: Comprobante; sinResultado?: boolean }>({});
    useTitulo(`${t('booking.title')} | EcoRuta`, t('booking.intro'));

    useEffect(() => {
        const actualizar = () => setLista(leerComprobantes());
        window.addEventListener(CAMBIO_INSCRIPCIONES, actualizar);
        window.addEventListener('storage', actualizar);
        return () => {
            window.removeEventListener(CAMBIO_INSCRIPCIONES, actualizar);
            window.removeEventListener('storage', actualizar);
        };
    }, []);

    // La API no lista inscripciones (RN-08): el código se busca entre las guardadas en este navegador.
    function consultar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        const buscado = codigo.trim().toUpperCase();
        if (!buscado) return setConsulta({ error: t('booking.codeRequired') });
        if (!FORMATO_CODIGO.test(buscado)) return setConsulta({ error: t('booking.codeFormat') });
        const encontrado = lista.find(c => c.codigo === buscado);
        setConsulta(encontrado ? { encontrado } : { sinResultado: true });
    }

    return (
        <main className="pagina-info pagina-mis-inscripciones">
            <div className="info-contenido mis-inscripciones-grilla">
                {anterior && (
                    <a className="volver-simple" href={`#${anterior}`}>
                        <Trazo nombre="flechaDerecha" />{t('routes.back')} {t('a11y.backToPrevious')}
                    </a>
                )}

                <section className="tarjeta-info mis-inscripciones-principal" aria-labelledby="titulo-mis-inscripciones">
                    <h2 id="titulo-mis-inscripciones">{t('booking.title')}</h2>
                    <p className="tarjeta-info-intro">{t('booking.intro')}</p>

                    {lista.length === 0 ? (
                        <div className="mis-inscripciones-vacio">
                            <IlustracionMochila />
                            <h3>{t('booking.emptyTitle')}</h3>
                            <p>{t('booking.emptyText')}</p>
                            <a href="#/" className="boton-info">
                                {t('booking.explore')}<Trazo nombre="flechaDerecha" />
                            </a>
                        </div>
                    ) : (
                        <ul className="lista-comprobantes">
                            {lista.map(c => (
                                <li key={c.codigo}>
                                    <ComprobanteInscripcion comprobante={c} enlace={false} />
                                    <div className="comprobante-acciones">
                                        <a href={`#/ruta/${c.rutaId}`}>{t('booking.viewRoute')}</a>
                                        <button
                                            type="button"
                                            className="btn-quitar-comprobante"
                                            onClick={() => borrarComprobante(c.codigo)}
                                            aria-label={`${t('booking.remove')}: ${c.codigo}`}
                                        >
                                            {t('booking.remove')}
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}

                    <p className="nota-importante">
                        <Trazo nombre="info" />
                        <span><strong>{t('booking.noteTitle')}</strong> {t('booking.privacy')}</span>
                    </p>
                </section>

                <div className="mis-inscripciones-lateral">
                    <section className="tarjeta-info" aria-labelledby="titulo-consultar">
                        <h3 id="titulo-consultar">{t('booking.lookupTitle')}</h3>
                        <p className="tarjeta-info-intro">{t('booking.lookupText')}</p>
                        <form className="form-consultar" onSubmit={consultar} noValidate>
                            <label htmlFor="codigo-reserva" className="sr-only">{t('booking.code')}</label>
                            <div className="campo-busqueda">
                                <svg className="trazo" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" focusable="false">
                                    <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" />
                                </svg>
                                <input
                                    id="codigo-reserva"
                                    type="text"
                                    inputMode="text"
                                    autoComplete="off"
                                    spellCheck={false}
                                    placeholder={t('booking.codePlaceholder')}
                                    value={codigo}
                                    onChange={e => setCodigo(e.target.value)}
                                    aria-invalid={consulta.error ? true : undefined}
                                    aria-describedby={consulta.error ? 'error-codigo' : undefined}
                                />
                            </div>
                            {consulta.error && <p id="error-codigo" className="mensaje-error" role="alert">{consulta.error}</p>}
                            <button type="submit" className="boton-info boton-bloque">{t('booking.lookupButton')}</button>
                        </form>
                        <div aria-live="polite">
                            {consulta.encontrado && <ComprobanteInscripcion comprobante={consulta.encontrado} enlace={false} />}
                            {consulta.sinResultado && <p className="consulta-sin-resultado">{t('booking.notFound')}</p>}
                        </div>
                    </section>

                    <section className="tarjeta-info" aria-labelledby="titulo-ayuda">
                        <h3 id="titulo-ayuda">{t('booking.helpTitle')}</h3>
                        <p className="tarjeta-info-intro">{t('booking.helpText')}</p>
                        <ul className="ayuda-contacto">
                            <li>
                                <Trazo nombre="telefono" />
                                <span className="sr-only">{t('contact.phone')}: </span>
                                <DatoCopiable valor={CONTACTO.telefono} enlace={ENLACE_TELEFONO} tipo="phone" />
                            </li>
                            <li>
                                <Trazo nombre="correo" />
                                <span className="sr-only">{t('contact.email')}: </span>
                                <DatoCopiable valor={CONTACTO.correo} enlace={ENLACE_CORREO} tipo="email" />
                            </li>
                        </ul>
                        <a href="#/contacto" className="boton-contorno boton-bloque">{t('booking.support')}</a>
                    </section>
                </div>
            </div>
        </main>
    );
}

export default MisInscripciones;
