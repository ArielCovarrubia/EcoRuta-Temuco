import { useEffect, useState } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import { useEscritorio } from '../hooks/useEscritorio';

interface DatoCopiableProps {
    /** Texto visible: el correo o el teléfono. */
    valor: string;
    /** Enlace mailto: o tel: que se usa en celulares. */
    enlace: string;
    /** "email" o "phone": define los textos del botón y de la confirmación. */
    tipo: 'email' | 'phone';
    className?: string;
}

/**
 * Correo o teléfono de contacto (BUG-03, BUG-04).
 * En celular es un enlace que abre la app de correo o de llamadas.
 * En escritorio se muestra como texto con un botón "Copiar", porque ahí
 * mailto: y tel: suelen no tener aplicación asociada.
 */
function DatoCopiable({ valor, enlace, tipo, className = '' }: DatoCopiableProps) {
    const { t } = useIdioma();
    const escritorio = useEscritorio();
    const [estado, setEstado] = useState<'' | 'copied' | 'copyError'>('');

    useEffect(() => {
        if (!estado) return;
        const id = window.setTimeout(() => setEstado(''), 3500);
        return () => window.clearTimeout(id);
    }, [estado]);

    async function copiar() {
        try {
            await navigator.clipboard.writeText(valor);
            setEstado('copied');
        } catch {
            setEstado('copyError');
        }
    }

    if (!escritorio) {
        return <a className={`dato-copiable ${className}`} href={enlace}>{valor}</a>;
    }

    const etiqueta = tipo === 'email' ? t('contact.copyEmail') : t('contact.copyPhone');

    return (
        <span className={`dato-copiable ${className}`}>
            <span className="dato-copiable-valor">{valor}</span>
            <button type="button" className="btn-copiar-dato" onClick={copiar} aria-label={`${etiqueta}: ${valor}`}>
                {estado === 'copied' ? t('contact.copiedShort') : t('emergency.copy')}
            </button>
            <span className="sr-only" role="status" aria-live="polite">
                {estado === 'copied' && t(tipo === 'email' ? 'contact.emailCopied' : 'contact.phoneCopied')}
                {estado === 'copyError' && t('contact.copyError')}
            </span>
        </span>
    );
}

export default DatoCopiable;
