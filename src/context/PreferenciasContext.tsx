import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { IdiomaContext, crearTraductor } from '../i18n/IdiomaContext';
import type { Idioma } from '../i18n/IdiomaContext';

export const TAMANOS = ['pequeno', 'normal', 'grande', 'muy-grande'] as const;
export type Tamano = (typeof TAMANOS)[number];

// El almacenamiento puede estar bloqueado (modo privado): nunca debe romper el sitio.
function leer(clave: string): string | null {
    try { return localStorage.getItem(clave); } catch { return null; }
}
function guardar(clave: string, valor: string): void {
    try { localStorage.setItem(clave, valor); } catch { /* sin almacenamiento */ }
}
function borrar(...claves: string[]): void {
    try { claves.forEach(c => localStorage.removeItem(c)); } catch { /* sin almacenamiento */ }
}

const CLAVES_ACCESIBILIDAD = ['tema', 'contrasteAlto', 'tamanoTexto'];

interface Preferencias {
    tamano: Tamano;
    contraste: boolean;
    oscuro: boolean;
    cambiarTamano: (t: Tamano) => void;
    cambiarContraste: (v: boolean) => void;
    cambiarOscuro: (v: boolean) => void;
    cambiarIdioma: (i: Idioma) => void;
    decisionCookies: string | null;
    preferenciasGuardadas: () => { accesibilidad: boolean; idioma: boolean };
    aceptarCookies: () => void;
    rechazarCookies: () => void;
    guardarPreferencias: (accesibilidad: boolean, idioma: boolean) => void;
    revocarPreferencias: () => void;
    panelAbierto: boolean;
    abrirPanel: () => void;
    cerrarPanel: () => void;
}

const PreferenciasContext = createContext<Preferencias | null>(null);

export function ProveedorPreferencias({ children }: { children: ReactNode }) {
    const recordar = () => leer('guardarAccesibilidad') === 'true';

    const [tamano, setTamano] = useState<Tamano>(() => {
        const t = recordar() ? leer('tamanoTexto') : null;
        return TAMANOS.find(x => x === t) ?? 'normal';
    });
    const [contraste, setContraste] = useState(() => recordar() && leer('contrasteAlto') === 'true');
    const [oscuro, setOscuro] = useState(() => recordar() && leer('tema') === 'oscuro');
    const [idioma, setIdioma] = useState<Idioma>(() =>
        leer('guardarIdioma') === 'true' && leer('idioma') === 'en' ? 'en' : 'es'
    );
    const [decisionCookies, setDecision] = useState(() => leer('decisionCookies'));
    const [panelAbierto, setPanelAbierto] = useState(false);

    useEffect(() => {
        const raiz = document.documentElement.classList;
        raiz.remove(...TAMANOS.map(t => `texto-${t}`));
        raiz.add(`texto-${tamano}`);
    }, [tamano]);

    useEffect(() => {
        document.body.classList.toggle('alto-contraste', contraste);
        document.body.classList.toggle('modo-oscuro', oscuro);
    }, [contraste, oscuro]);

    useEffect(() => { document.documentElement.lang = idioma; }, [idioma]);

    const traduccion = useMemo(() => ({ idioma, t: crearTraductor(idioma) }), [idioma]);

    // Solo se escribe en el navegador con autorización expresa.
    const guardarSiAccesibilidad = (clave: string, v: string) => { if (recordar()) guardar(clave, v); };

    // Al autorizar, se guarda lo que la persona ya tiene elegido.
    const guardarAccesibilidadActual = () => {
        guardar('tamanoTexto', tamano);
        guardar('contrasteAlto', String(contraste));
        guardar('tema', oscuro ? 'oscuro' : 'claro');
    };

    const valor: Preferencias = {
        tamano,
        contraste,
        oscuro,
        cambiarTamano: t => { setTamano(t); guardarSiAccesibilidad('tamanoTexto', t); },
        cambiarContraste: v => { setContraste(v); guardarSiAccesibilidad('contrasteAlto', String(v)); },
        cambiarOscuro: v => { setOscuro(v); guardarSiAccesibilidad('tema', v ? 'oscuro' : 'claro'); },
        cambiarIdioma: i => { setIdioma(i); if (leer('guardarIdioma') === 'true') guardar('idioma', i); },
        decisionCookies,
        preferenciasGuardadas: () => ({
            accesibilidad: recordar(),
            idioma: leer('guardarIdioma') === 'true'
        }),
        aceptarCookies: () => {
            guardar('decisionCookies', 'aceptar');
            guardar('preferenciasOpcionales', 'true');
            guardar('guardarAccesibilidad', 'true');
            guardar('guardarIdioma', 'true');
            guardar('idioma', idioma);
            guardarAccesibilidadActual();
            setDecision('aceptar');
        },
        rechazarCookies: () => {
            guardar('decisionCookies', 'rechazar');
            guardar('preferenciasOpcionales', 'false');
            guardar('guardarAccesibilidad', 'false');
            guardar('guardarIdioma', 'false');
            borrar('idioma', ...CLAVES_ACCESIBILIDAD);
            setDecision('rechazar');
        },
        guardarPreferencias: (accesibilidad, conIdioma) => {
            guardar('guardarAccesibilidad', String(accesibilidad));
            guardar('guardarIdioma', String(conIdioma));
            // No autorizar el guardado no cambia lo que se está viendo.
            if (conIdioma) guardar('idioma', idioma);
            else borrar('idioma');
            if (accesibilidad) guardarAccesibilidadActual();
            else borrar(...CLAVES_ACCESIBILIDAD);
            guardar('decisionCookies', 'personalizada');
            guardar('preferenciasOpcionales', String(accesibilidad || conIdioma));
            setDecision('personalizada');
        },
        revocarPreferencias: () => {
            borrar('decisionCookies', 'preferenciasOpcionales', 'guardarAccesibilidad',
                'guardarIdioma', 'idioma', ...CLAVES_ACCESIBILIDAD);
            setDecision(null);
        },
        panelAbierto,
        abrirPanel: () => setPanelAbierto(true),
        cerrarPanel: () => setPanelAbierto(false)
    };

    return (
        <PreferenciasContext.Provider value={valor}>
            <IdiomaContext.Provider value={traduccion}>{children}</IdiomaContext.Provider>
        </PreferenciasContext.Provider>
    );
}

export function usePreferencias(): Preferencias {
    const valor = useContext(PreferenciasContext);
    if (!valor) throw new Error('Falta ProveedorPreferencias');
    return valor;
}
