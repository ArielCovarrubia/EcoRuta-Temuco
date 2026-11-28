import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import type { Idioma } from '../i18n/IdiomaContext';
import { TAMANOS, usePreferencias } from '../context/PreferenciasContext';
import { useFocoAtrapado } from '../hooks/useFocoAtrapado';
import { useUbicacion } from '../router';
import { REDES } from './Iconos';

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
    const panel = useRef<HTMLElement>(null);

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
            <aside
                ref={panel}
                id="menu-accesibilidad"
                className={abierto && visible ? 'abierto' : ''}
                role="dialog"
                aria-modal="true"
                aria-label={t('header.menuLabel')}
                aria-hidden={!abierto}
                hidden={!visible}
            >
                <button id="btn-cerrar-menu" type="button" aria-label={t('header.menuClose')} onClick={() => setAbierto(false)}>
                    ×
                </button>

                <section className="seccion-contactos">
                    <h2>{t('header.contacts')}</h2>
                    <p>{t('header.emailPending')}</p>
                    <p>{t('header.phonePending')}</p>
                    <a id="enlace-contacto" href="#/contacto" onClick={() => setAbierto(false)}>
                        <span>{t('header.contact')}</span>
                    </a>
                    <div className="redes-menu">
                        {REDES.map(red => (
                            <a key={red.nombre} href={red.url} target="_blank" rel="noopener noreferrer" aria-label={t(red.menu)}>
                                {red.nombre}
                            </a>
                        ))}
                    </div>
                </section>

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

                    <label>
                        <input
                            type="checkbox"
                            id="contraste-alto"
                            checked={p.contraste}
                            onChange={e => p.cambiarContraste(e.target.checked)}
                            onKeyDown={alPulsarEnter(() => p.cambiarContraste(!p.contraste))}
                        />
                        <span>{t('header.highContrast')}</span>
                    </label>
                    <label>
                        <input
                            type="checkbox"
                            id="btn-tema"
                            checked={p.oscuro}
                            onChange={e => p.cambiarOscuro(e.target.checked)}
                            onKeyDown={alPulsarEnter(() => p.cambiarOscuro(!p.oscuro))}
                        />
                        <span>{t('header.darkMode')}</span>
                    </label>

                    <div className="selector-idioma">
                        <label htmlFor="selector-idioma">{t('header.language')}</label>
                        <select id="selector-idioma" value={idioma} onChange={e => p.cambiarIdioma(e.target.value as Idioma)}>
                            <option value="es">Español</option>
                            <option value="en">English</option>
                        </select>
                    </div>

                    {p.decisionCookies && (
                        <button
                            id="btn-preferencias-cookies"
                            type="button"
                            className="btn-tamano"
                            aria-haspopup="dialog"
                            onClick={() => { setAbierto(false); p.abrirPanel(); }}
                        >
                            {t('extra.cookiePreferences')}
                        </button>
                    )}
                </section>
            </aside>
        </>
    );
}

export default MenuLateral;
