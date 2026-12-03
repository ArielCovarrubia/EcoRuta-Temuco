import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import type { Idioma } from '../i18n/IdiomaContext';
import { TAMANOS, usePreferencias } from '../context/PreferenciasContext';
import { useFocoAtrapado } from '../hooks/useFocoAtrapado';
import { useUbicacion } from '../router';
import { Icono, REDES, Trazo } from './Iconos';
import type { NombreTrazo } from './Iconos';
import { COMUNAS } from '../utils/comunas';
import { ABRIR_EMERGENCIA } from './Emergencia';
import DatoCopiable from './DatoCopiable';
import { CONTACTO, ENLACE_CORREO, ENLACE_TELEFONO } from '../utils/contacto';

type Pestana = 'navegacion' | 'accesibilidad';

const PESTANAS: { clave: Pestana; icono: NombreTrazo; texto: string }[] = [
    { clave: 'navegacion', icono: 'brujula', texto: 'menu.navTab' },
    { clave: 'accesibilidad', icono: 'engranaje', texto: 'header.accessibility' }
];

const SIMBOLOS_TAMANO = { 'pequeno': 'A-', 'normal': 'A', 'grande': 'A+', 'muy-grande': 'A++' } as const;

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
    const [pestana, setPestana] = useState<Pestana>('navegacion');
    const [rutasAbiertas, setRutasAbiertas] = useState(false);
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

    useEffect(() => {
        setAbierto(false);
        // En la página de una ciudad, "Rutas Ecológicas" aparece desplegado con esa ciudad marcada.
        setRutasAbiertas(COMUNAS.some(c => ruta === `/${c.clave}`));
    }, [ruta]);

    // Mientras el menú está abierto, su propio botón de emergencia reemplaza al flotante.
    useEffect(() => {
        document.body.classList.toggle('menu-abierto', abierto);
        return () => document.body.classList.remove('menu-abierto');
    }, [abierto]);

    useFocoAtrapado(panel, abierto && visible, () => setAbierto(false));

    // Flechas izquierda/derecha cambian de pestaña (patrón de pestañas de WAI-ARIA).
    const moverPestana = (e: KeyboardEvent<HTMLButtonElement>) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
        e.preventDefault();
        const actual = PESTANAS.findIndex(x => x.clave === pestana);
        const siguiente = e.key === 'Home' ? 0
            : e.key === 'End' ? PESTANAS.length - 1
            : (actual + (e.key === 'ArrowRight' ? 1 : -1) + PESTANAS.length) % PESTANAS.length;
        setPestana(PESTANAS[siguiente].clave);
        document.getElementById(`pestana-${PESTANAS[siguiente].clave}`)?.focus();
    };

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
                {/* El contenido se arma recién al abrir el menú: cerrado no suma trabajo al cargar la página. */}
                {visible && (
                    <>
                        <div className="menu-cabecera">
                            <p className="menu-titulo"><Trazo nombre="hoja" />{t('extra.menuTitle')}</p>
                            <button id="btn-cerrar-menu" type="button" aria-label={t('header.menuClose')} onClick={() => setAbierto(false)}>
                                ×
                            </button>
                        </div>

                        <div className="menu-pestanas" role="tablist" aria-label={t('menu.tabsLabel')}>
                            {PESTANAS.map(({ clave, icono, texto }) => (
                                <button
                                    key={clave}
                                    id={`pestana-${clave}`}
                                    type="button"
                                    role="tab"
                                    aria-selected={pestana === clave}
                                    aria-controls={`panel-${clave}`}
                                    tabIndex={pestana === clave ? 0 : -1}
                                    className="menu-pestana"
                                    onClick={() => setPestana(clave)}
                                    onKeyDown={moverPestana}
                                >
                                    <Trazo nombre={icono} />
                                    <span>{t(texto)}</span>
                                </button>
                            ))}
                        </div>

                        <div className="menu-cuerpo">
                            <section
                                id="panel-navegacion"
                                role="tabpanel"
                                aria-labelledby="pestana-navegacion"
                                className="seccion-navegacion"
                                hidden={pestana !== 'navegacion'}
                            >
                                <h2>{t('menu.navTitle')}</h2>
                                <ul className="lista-navegacion">
                                    <li>
                                        <a href="#/" onClick={() => setAbierto(false)} aria-current={ruta === '/' ? 'page' : undefined}>
                                            <Trazo nombre="casa" />{t('header.home')}
                                        </a>
                                    </li>
                                    <li>
                                        <button
                                            type="button"
                                            className="enlace-desplegable"
                                            aria-expanded={rutasAbiertas}
                                            aria-controls="sublista-rutas"
                                            onClick={() => setRutasAbiertas(!rutasAbiertas)}
                                        >
                                            <Trazo nombre="arbol" />{t('menu.routes')}
                                            <span className="flecha-desplegable"><Trazo nombre="flechaAbajo" /></span>
                                        </button>
                                        <ul id="sublista-rutas" className="sublista-navegacion" hidden={!rutasAbiertas}>
                                            {COMUNAS.map(c => (
                                                <li key={c.clave}>
                                                    <a href={`#/${c.clave}`} onClick={() => setAbierto(false)} aria-current={ruta === `/${c.clave}` ? 'page' : undefined}>{c.nombre}</a>
                                                </li>
                                            ))}
                                        </ul>
                                    </li>
                                    <li>
                                        <a href="#/sustentabilidad" onClick={() => setAbierto(false)} aria-current={ruta === '/sustentabilidad' ? 'page' : undefined}>
                                            <Trazo nombre="hoja" />{t('menu.sustainability')}
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#/mis-inscripciones" onClick={() => setAbierto(false)} aria-current={ruta === '/mis-inscripciones' ? 'page' : undefined}>
                                            <Trazo nombre="boleto" />{t('booking.menuLink')}
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#/contacto" onClick={() => setAbierto(false)} aria-current={ruta === '/contacto' ? 'page' : undefined}>
                                            <Trazo nombre="mensaje" />{t('extra.contactUs')}
                                        </a>
                                    </li>
                                </ul>

                                <div className="menu-datos-contacto">
                                    <p className="dato-contacto-menu">
                                        <Trazo nombre="telefono" />
                                        <span className="sr-only">{t('contact.phone')}: </span>
                                        <DatoCopiable valor={CONTACTO.telefono} enlace={ENLACE_TELEFONO} tipo="phone" />
                                    </p>
                                    <p className="dato-contacto-menu">
                                        <Trazo nombre="correo" />
                                        <span className="sr-only">{t('contact.email')}: </span>
                                        <DatoCopiable valor={CONTACTO.correo} enlace={ENLACE_CORREO} tipo="email" />
                                    </p>
                                </div>

                                <div className="redes-menu">
                                    {REDES.map(red => (
                                        <a key={red.nombre} className={`red-${red.nombre.toLowerCase()}`} href={red.url} target="_blank" rel="noopener noreferrer" aria-label={t(red.menu)}>
                                            <Icono camino={red.icono} lado={18} />
                                        </a>
                                    ))}
                                </div>
                            </section>

                            <section
                                id="panel-accesibilidad"
                                role="tabpanel"
                                aria-labelledby="pestana-accesibilidad"
                                className="seccion-accesibilidad"
                                hidden={pestana !== 'accesibilidad'}
                            >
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
                                                <span className="tamano-simbolo" aria-hidden="true">{SIMBOLOS_TAMANO[tamano]}</span>
                                                <span className="tamano-nombre">{t(CLAVES_TAMANO[tamano])}</span>
                                            </button>
                                        ))}
                                    </div>
                                </fieldset>

                                <p className="sr-only" aria-live="polite" aria-atomic="true">{anuncio}</p>

                                <label className="interruptor">
                                    <span><Trazo nombre="luna" />{t('header.darkMode')}</span>
                                    <input
                                        type="checkbox"
                                        role="switch"
                                        id="btn-tema"
                                        checked={p.oscuro}
                                        onChange={e => p.cambiarOscuro(e.target.checked)}
                                        onKeyDown={alPulsarEnter(() => p.cambiarOscuro(!p.oscuro))}
                                    />
                                </label>
                                <label className="interruptor">
                                    <span><Trazo nombre="contraste" />{t('header.highContrast')}</span>
                                    <input
                                        type="checkbox"
                                        role="switch"
                                        id="contraste-alto"
                                        checked={p.contraste}
                                        onChange={e => p.cambiarContraste(e.target.checked)}
                                        onKeyDown={alPulsarEnter(() => p.cambiarContraste(!p.contraste))}
                                    />
                                </label>

                                <div className="selector-idioma">
                                    <Trazo nombre="globo" />
                                    <label htmlFor="selector-idioma">{t('header.language')}:</label>
                                    <select id="selector-idioma" value={idioma} onChange={e => p.cambiarIdioma(e.target.value as Idioma)}>
                                        <option value="es">Español</option>
                                        <option value="en">English</option>
                                    </select>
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
                    </>
                )}
            </div>
        </>
    );
}

export default MenuLateral;
