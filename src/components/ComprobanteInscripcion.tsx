import { useEffect, useState } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import { desdeIso, fechaCompleta } from '../utils/fechas';
import type { Comprobante } from '../utils/misInscripciones';
// Estilos de las páginas de información: se descargan con la primera página o componente que los usa.
import '../styles/paginas-info.css';

/** Tarjeta con el código de reserva y los datos de la inscripción (BUG-08). */
function ComprobanteInscripcion({ comprobante, enlace = true }: { comprobante: Comprobante; enlace?: boolean }) {
    const { idioma, t } = useIdioma();
    const [copiado, setCopiado] = useState<'' | 'ok' | 'error'>('');

    useEffect(() => {
        if (!copiado) return;
        const id = window.setTimeout(() => setCopiado(''), 3500);
        return () => window.clearTimeout(id);
    }, [copiado]);

    async function copiar() {
        try {
            await navigator.clipboard.writeText(comprobante.codigo);
            setCopiado('ok');
        } catch {
            setCopiado('error');
        }
    }

    const fecha = fechaCompleta(desdeIso(comprobante.fechaSalida), idioma);

    return (
        <div className="comprobante">
            <p className="comprobante-etiqueta">{t('booking.code')}</p>
            <p className="comprobante-codigo">
                <strong>{comprobante.codigo}</strong>
                <button type="button" className="btn-copiar-dato" onClick={copiar} aria-label={`${t('booking.copyCode')}: ${comprobante.codigo}`}>
                    {copiado === 'ok' ? t('contact.copiedShort') : t('emergency.copy')}
                </button>
            </p>
            <span className="sr-only" role="status" aria-live="polite">
                {copiado === 'ok' && t('booking.codeCopied')}
                {copiado === 'error' && t('contact.copyError')}
            </span>
            <dl className="comprobante-datos">
                <div><dt>{t('booking.route')}</dt><dd>{comprobante.ruta}</dd></div>
                <div><dt>{t('booking.date')}</dt><dd>{fecha}</dd></div>
                <div><dt>{t('booking.time')}</dt><dd>{comprobante.horaSalida}</dd></div>
                <div><dt>{t('booking.spots')}</dt><dd>{comprobante.cupos}</dd></div>
            </dl>
            {enlace && <a className="comprobante-enlace" href="#/mis-inscripciones">{t('booking.viewAll')}</a>}
        </div>
    );
}

export default ComprobanteInscripcion;
