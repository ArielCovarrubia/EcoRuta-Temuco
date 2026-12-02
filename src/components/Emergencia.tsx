import { useEffect, useRef, useState } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import { useEscritorio } from '../hooks/useEscritorio';

const TELEFONOS = [
    { numero: '133', nombre: 'emergency.carabineros', llamar: 'emergency.callCarabineros' },
    { numero: '131', nombre: 'emergency.ambulance', llamar: 'emergency.callAmbulance' },
    { numero: '132', nombre: 'emergency.firefighters', llamar: 'emergency.callFirefighters' },
    { numero: '130', nombre: 'emergency.conaf', llamar: 'emergency.callConaf' }
];

/** Evento con el que otras partes de la página (el menú) abren este directorio. */
export const ABRIR_EMERGENCIA = 'ecoruta:emergencia';

/** Directorio de emergencias (RN-03): llamada directa en móviles y copia en escritorio. */
function Emergencia() {
    const { t } = useIdioma();
    const [abierto, setAbierto] = useState(false);
    const [estado, setEstado] = useState('');
    const escritorio = useEscritorio();
    const boton = useRef<HTMLButtonElement>(null);
    const panel = useRef<HTMLElement>(null);

    useEffect(() => { if (abierto) panel.current?.focus(); }, [abierto]);

    // Esc cierra el panel y devuelve el foco al botón que lo abrió (BUG-02).
    // Si otra ventana (el modal de ruta) ya atendió la tecla, no se hace nada.
    useEffect(() => {
        if (!abierto) return;
        function teclado(evento: KeyboardEvent) {
            if (evento.key !== 'Escape' || evento.defaultPrevented) return;
            evento.preventDefault();
            setAbierto(false);
            setEstado('');
            boton.current?.focus();
        }
        document.addEventListener('keydown', teclado);
        return () => document.removeEventListener('keydown', teclado);
    }, [abierto]);

    function cerrar() {
        setAbierto(false);
        setEstado('');
        boton.current?.focus();
    }

    useEffect(() => {
        // Se abre un instante después para que el menú alcance a devolver el foco antes.
        const abrir = () => window.setTimeout(() => setAbierto(true), 0);
        window.addEventListener(ABRIR_EMERGENCIA, abrir);
        return () => window.removeEventListener(ABRIR_EMERGENCIA, abrir);
    }, []);

    async function copiar(numero: string) {
        try {
            await navigator.clipboard.writeText(numero);
            setEstado('emergency.copied');
        } catch {
            setEstado('emergency.copyError');
        }
    }

    return (
        <>
            <button
                ref={boton}
                id="btn-emergencia-flotante"
                className="btn-emergencia-sticky"
                type="button"
                aria-label={t('emergency.openLabel')}
                aria-expanded={abierto}
                aria-controls="panel-emergencia"
                onClick={() => setAbierto(!abierto)}
            >
                <span className="texto-btn">{t('emergency.button')}</span>
            </button>

            <section
                ref={panel}
                id="panel-emergencia"
                className={`panel-emergencia ${abierto ? '' : 'oculto'}`}
                tabIndex={-1}
                aria-labelledby="titulo-emergencia"
            >
                <h3 id="titulo-emergencia">{t('emergency.title')}</h3>
                <p className="aviso-medico">{t('emergency.notice')}</p>
                <ul>
                    {TELEFONOS.map(tel => (
                        <li key={tel.numero}>
                            <span>{t(tel.nombre)}</span>
                            <a href={`tel:${tel.numero}`} aria-label={t(tel.llamar)}>{tel.numero}</a>
                            <button type="button" className="btn-copiar-telefono" hidden={!escritorio} onClick={() => copiar(tel.numero)}>
                                {t('emergency.copy')}
                            </button>
                        </li>
                    ))}
                </ul>
                <p id="estado-copia-telefono" role="status" aria-live="polite">{estado && t(estado)}</p>
                <button
                    id="cerrar-panel-emergencia"
                    type="button"
                    onClick={cerrar}
                >
                    {t('emergency.close')}
                </button>
            </section>
        </>
    );
}

export default Emergencia;
