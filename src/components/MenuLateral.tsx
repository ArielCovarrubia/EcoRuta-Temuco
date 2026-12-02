import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import type { Idioma } from '../i18n/IdiomaContext';
import { TAMANOS, usePreferencias } from '../context/PreferenciasContext';
import { useFocoAtrapado } from '../hooks/useFocoAtrapado';
import { useUbicacion } from '../router';
import { Icono, REDES, Trazo } from './Iconos';
import { ABRIR_EMERGENCIA } from './Emergencia';
import DatoCopiable from './DatoCopiable';
import { CONTACTO, ENLACE_CORREO, ENLACE_TELEFONO } from '../utils/contacto';

const CLAVES_TAMANO = {
    'pequeno': 'header.small',
    'normal': 'header.normal',
    'grande': 'header.large',
    'muy-grande': 'header.veryLarge'
} as const;

/** Se dibuja dentro de <header> (igual que el sitio original) para heredar sus estilos. */
function MenuLateral({ navegacion }: { navegacion?: ReactNode }) {
    const { idioma, t } = useIdioma();
    const p = usePreferencias();
    const { ruta } = useUbicacion();
    const [abierto, setAbierto] = useState(false);
    const [visible, setVisible] = useState(false);
    const [anuncio, setAnuncio] = useState('');
    const panel = useRef<HTMLDivElement>(null);

    // El panel permanece montado 300 ms al cerrar para que se vea la animación.
    useEffect(() => {
        if (abierto) {
            setVisible(true);
            return;
        }
        const espera = window.setTimeout(() => setVisible(false), 300);
        return () => window.clearTimeout(espera);
    }, [abierto]);

    useEffect(() => { setAbierto(false); }, [ruta]);

    // Mientras el menú está abierto, su propio botón de emergencia reemplaza al flotante.
    useEffect(() => {
        document.body.classList.toggle('menu-abierto', abierto);
        return () => document.body.classList.remove('menu-abierto');
    }, [abierto]);

    useFocoAtrapado(panel, abierto && visible, () => setAbierto(false));

    const alPulsarEnter = (accion: () => void) => (e: KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            accion();
        }
    };

    return (
        <>
            <div className="header-derecha">
                {navegacion}
                <div className="acciones-header">
                    <button
                        id="btn-menu-lateral"
                        type="button"
                        aria-label={t('header.menuOpen')}
                        aria-expanded={abierto}
                        aria-controls="menu-accesibilidad"
                        onClick={() => setAbierto(true)}
                    >
                        <span aria-hidden="true">☰</span>
                    </button>
                </div>
            </div>

            <div id="fondo-menu-lateral" hidden={!abierto} onClick={() => setAbierto(false)} />
            {/* div y no <aside>: role="dialog" no está permitido en <aside> (axe: aria-allowed-role). */}
            <div
                ref={panel}
                id="menu-accesibilidad"
                className={abierto && visible ? 'abierto' : ''}
                role="dialog"
                aria-modal="true"
                aria-label={t('header.menuLabel')}
                aria-hidden={visible && !abierto ? true : undefined}
                hidden={!visible}
            >
                <div className="menu-cabecera">
                    <p className="menu-titulo"><Trazo nombre="hoja" />{t('extra.menuTitle')}</p>
                    <button id="btn-cerrar-menu" type="button" aria-label={t('header.menuClose')} onClick={() => setAbierto(false)}>
                        ×
                    </button>
                </div>

                <div className="menu-cuerpo">
                    <section className="seccion-accesibilidad">
                        <h2>{t('header.accessibility')}</h2>
                        <fieldset className="grupo-tamano-texto">
                            <legend>{t('header.textSize')}</legend>
                            <div className="botones-tamano">
                                {TAMANOS.map(tamano => (
                                    <button
                                        key={tamano}
                                        type="button"
                                        className="btn-tamano"
                                        aria-pressed={p.tamano === tamano}
                                        onClick={() => {
                                            p.cambiarTamano(tamano);
                                            setAnuncio(t('extra.textSizeSet', { name: t(CLAVES_TAMANO[tamano]) }));
                                        }}
                                    >
                                        {t(CLAVES_TAMANO[tamano])}
                                    </button>
                                ))}
                            </div>
                        </fieldset>

                        <p className="sr-only" aria-live="polite" aria-atomic="true">{anuncio}</p>

                        <label className="interruptor">
                            <span>{t('header.highContrast')}</span>
                            <input
                                type="checkbox"
                                role="switch"
                                id="contraste-alto"
                                checked={p.contraste}
                                onChange={e => p.cambiarContraste(e.target.checked)}
                                onKeyDown={alPulsarEnter(() => p.cambiarContraste(!p.contraste))}
                            />
                        </label>
                        <label className="interruptor">
                            <span>{t('header.darkMode')}</span>
                            <input
                                type="checkbox"
                                role="switch"
                                id="btn-tema"
                                checked={p.oscuro}
                                onChange={e => p.cambiarOscuro(e.target.checked)}
                                onKeyDown={alPulsarEnter(() => p.cambiarOscuro(!p.oscuro))}
                            />
                        </label>

                        <div className="selector-idioma">
                            <label htmlFor="selector-idioma">{t('header.language')}</label>
                            <div className="selector-con-icono">
                                <Trazo nombre="globo" />
                                <select id="selector-idioma" value={idioma} onChange={e => p.cambiarIdioma(e.target.value as Idioma)}>
                                    <option value="es">Español</option>
                                    <option value="en">English</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    <section className="seccion-contactos">
                        <h2>{t('header.contacts')}</h2>
                        <p className="dato-contacto-menu">
                            <Trazo nombre="correo" />
                            <span className="sr-only">{t('contact.email')}: </span>
                            <DatoCopiable valor={CONTACTO.correo} enlace={ENLACE_CORREO} tipo="email" />
                        </p>
                        <p className="dato-contacto-menu">
                            <Trazo nombre="telefono" />
                            <span className="sr-only">{t('contact.phone')}: </span>
                            <DatoCopiable valor={CONTACTO.telefono} enlace={ENLACE_TELEFONO} tipo="phone" />
                        </p>
                        <a id="enlace-contacto" href="#/contacto" onClick={() => setAbierto(false)}>
                            <span>{t('extra.contactUs')}</span>
                        </a>
                        <a id="enlace-mis-inscripciones" href="#/mis-inscripciones" onClick={() => setAbierto(false)}>
                            <span>{t('booking.menuLink')}</span>
                        </a>
                        <div className="redes-menu">
                            {REDES.map(red => (
                                <a key={red.nombre} className={`red-${red.nombre.toLowerCase()}`} href={red.url} target="_blank" rel="noopener noreferrer" aria-label={t(red.menu)}>
                                    <Icono camino={red.icono} lado={18} />
                                    {red.nombre}
                                </a>
                            ))}
                        </div>
                    </section>
                </div>

                <div className="menu-pie">
                    {p.decisionCookies && (
                        <button
                            id="btn-preferencias-cookies"
                            type="button"
                            aria-haspopup="dialog"
                            onClick={() => { setAbierto(false); p.abrirPanel(); }}
                        >
                            <Trazo nombre="galleta" />
                            {t('extra.cookiePreferences')}
                        </button>
                    )}
                    <button
                        id="btn-emergencia-menu"
                        type="button"
                        aria-label={t('emergency.openLabel')}
                        onClick={() => { setAbierto(false); window.dispatchEvent(new Event(ABRIR_EMERGENCIA)); }}
                    >
                        {t('emergency.button')}
                    </button>
                </div>
            </div>
        </>
    );
}

export default MenuLateral;
