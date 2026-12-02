import { useEffect, useState } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import { useTitulo } from '../hooks/useTitulo';
import ComprobanteInscripcion from '../components/ComprobanteInscripcion';
import { borrarComprobante, CAMBIO_INSCRIPCIONES, leerComprobantes } from '../utils/misInscripciones';

/** Inscripciones hechas desde este navegador, con su código de reserva (BUG-08). */
function MisInscripciones() {
    const { t } = useIdioma();
    const [lista, setLista] = useState(leerComprobantes);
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

    return (
        <main className="pagina-info pagina-mis-inscripciones">
            <div className="info-contenido mis-inscripciones">
                <section className="tarjeta-info" aria-labelledby="titulo-mis-inscripciones">
                    <h2 id="titulo-mis-inscripciones">{t('booking.title')}</h2>
                    <p className="tarjeta-info-intro">{t('booking.intro')}</p>

                    {lista.length === 0 ? (
                        <div className="mis-inscripciones-vacio">
                            <p>{t('booking.empty')}</p>
                            <a href="#/" className="boton-info">{t('booking.explore')}</a>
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
                    <p className="tarjeta-info-nota">{t('booking.privacy')}</p>
                </section>
            </div>
        </main>
    );
}

export default MisInscripciones;
