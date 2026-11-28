import { useRef, useState } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import { usePreferencias } from '../context/PreferenciasContext';
import { useFocoAtrapado } from '../hooks/useFocoAtrapado';

function PanelPreferencias({ alCerrar }: { alCerrar: () => void }) {
    const { t } = useIdioma();
    const p = usePreferencias();
    const [inicial] = useState(p.preferenciasGuardadas);
    const [accesibilidad, setAccesibilidad] = useState(inicial.accesibilidad);
    const [conIdioma, setConIdioma] = useState(inicial.idioma);
    const panel = useRef<HTMLElement>(null);

    useFocoAtrapado(panel, true, alCerrar);

    return (
        <section ref={panel} id="panel-preferencias" role="dialog" aria-labelledby="titulo-preferencias">
            <h2 id="titulo-preferencias">{t('cookies.preferencesTitle')}</h2>
            <p>{t('cookies.preferencesDescription')}</p>
            <label>
                <input type="checkbox" checked={accesibilidad} onChange={e => setAccesibilidad(e.target.checked)} />
                <span>{t('cookies.accessibilityPreference')}</span>
            </label>
            <label>
                <input type="checkbox" checked={conIdioma} onChange={e => setConIdioma(e.target.checked)} />
                <span>{t('cookies.languagePreference')}</span>
            </label>
            <div className="botones-cookies">
                <button type="button" onClick={() => { p.guardarPreferencias(accesibilidad, conIdioma); alCerrar(); }}>
                    {t('cookies.save')}
                </button>
                <button type="button" onClick={alCerrar}>{t('cookies.cancel')}</button>
                <button type="button" onClick={() => { p.revocarPreferencias(); alCerrar(); }}>
                    {t('cookies.revoke')}
                </button>
            </div>
        </section>
    );
}

function Aviso() {
    const { t } = useIdioma();
    const p = usePreferencias();
    const [gestionando, setGestionando] = useState(false);
    const contenido = useRef<HTMLDivElement>(null);

    useFocoAtrapado(contenido, !gestionando, () => {});

    return (
        <div id="aviso-cookies" role="dialog" aria-modal="true" aria-labelledby="titulo-cookies">
            <div className="contenido-cookies" ref={contenido}>
                <h2 id="titulo-cookies">{t('cookies.title')}</h2>
                <p>{t('cookies.description')}</p>
                <div className="botones-cookies">
                    <button type="button" onClick={p.aceptarCookies}>{t('cookies.accept')}</button>
                    <button type="button" onClick={p.rechazarCookies}>{t('cookies.reject')}</button>
                    <button type="button" aria-haspopup="dialog" onClick={() => setGestionando(true)}>
                        {t('cookies.manage')}
                    </button>
                </div>
            </div>
            {gestionando && <PanelPreferencias alCerrar={() => setGestionando(false)} />}
        </div>
    );
}

function AvisoCookies() {
    const { decisionCookies, panelAbierto, cerrarPanel } = usePreferencias();
    if (!decisionCookies) return <Aviso />;
    // Ya hubo una decisión: el panel se puede volver a abrir desde el menú.
    if (!panelAbierto) return null;
    return (
        <div id="aviso-cookies">
            <PanelPreferencias alCerrar={cerrarPanel} />
        </div>
    );
}

export default AvisoCookies;
