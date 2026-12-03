import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import { useTitulo } from '../hooks/useTitulo';
import { obtenerRutaAnterior } from '../router';
import { CORREO, Icono, PERSONAS, REDES, TELEFONO, Trazo } from '../components/Iconos';
import DatoCopiable from '../components/DatoCopiable';
import MapaRegion from '../components/MapaRegion';
import PortadaInfo from '../components/PortadaInfo';
import { CONTACTO, ENLACE_CORREO, ENLACE_TELEFONO } from '../utils/contacto';
// Estilos de las páginas de información: se descargan con la primera página o componente que los usa.
import '../styles/paginas-info.css';

type Campo = 'nombre' | 'email' | 'mensaje';
type Valores = Record<Campo, string>;

const VACIO: Valores = { nombre: '', email: '', mensaje: '' };

/** Devuelve la clave de traducción del error de cada campo inválido. */
function validar(v: Valores): Partial<Valores> {
    const errores: Partial<Valores> = {};
    if (!v.nombre.trim()) errores.nombre = 'contact.nameRequired';
    if (!v.email.trim()) errores.email = 'contact.emailRequired';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errores.email = 'contact.emailInvalid';
    if (v.mensaje.trim().length < 10) errores.mensaje = 'contact.messageInvalid';
    return errores;
}

function FormularioContacto() {
    const { t } = useIdioma();
    const [valores, setValores] = useState(VACIO);
    const [errores, setErrores] = useState<Partial<Valores>>({});
    const [enviado, setEnviado] = useState(false);
    const formulario = useRef<HTMLFormElement>(null);

    useEffect(() => {
        if (!enviado) return;
        const espera = window.setTimeout(() => setEnviado(false), 5000);
        return () => window.clearTimeout(espera);
    }, [enviado]);

    function enviar(e: FormEvent) {
        e.preventDefault();
        const nuevos = validar(valores);
        setErrores(nuevos);
        const primero = (Object.keys(nuevos) as Campo[])[0];
        if (primero) {
            formulario.current?.querySelector<HTMLElement>(`#${primero}`)?.focus();
            return;
        }
        setValores(VACIO);
        setEnviado(true);
    }

    const propiedades = (campo: Campo) => ({
        id: campo,
        value: valores[campo],
        className: errores[campo] ? 'invalido' : '',
        'aria-invalid': errores[campo] ? true : undefined,
        'aria-describedby': `error-${campo}`,
        onChange: (e: { target: { value: string } }) => {
            const nuevos = { ...valores, [campo]: e.target.value };
            setValores(nuevos);
            setErrores(validar(nuevos));
            setEnviado(false);
        }
    });

    const error = (campo: Campo) => (
        <small className="mensaje-error" id={`error-${campo}`} aria-live="polite">
            {errores[campo] ? t(errores[campo]) : ''}
        </small>
    );

    return (
        <section className="tarjeta-info tarjeta-formulario" aria-labelledby="titulo-formulario">
            <h3 id="titulo-formulario">{t('contact.formTitle')}</h3>
            <form ref={formulario} noValidate onSubmit={enviar}>
                <div className="campo-grupo">
                    <label htmlFor="nombre">{t('contactPage.nameLabel')}</label>
                    <input type="text" placeholder={t('contact.namePlaceholder')} {...propiedades('nombre')} />
                    {error('nombre')}
                </div>
                <div className="campo-grupo">
                    <label htmlFor="email">{t('contactPage.emailLabel')}</label>
                    <input type="email" placeholder={t('contact.emailPlaceholder')} {...propiedades('email')} />
                    {error('email')}
                </div>
                <div className="campo-grupo">
                    <label htmlFor="mensaje">{t('contactPage.messageLabel')}</label>
                    <textarea rows={4} placeholder={t('contact.messagePlaceholder')} {...propiedades('mensaje')} />
                    {error('mensaje')}
                </div>
                <button type="submit" className="btn-submit">{t('contact.send')}</button>
                <p className="mensaje-exito" aria-live="polite">{enviado ? t('contact.success') : ''}</p>
            </form>
        </section>
    );
}

function Contacto() {
    const { t } = useIdioma();
    const anterior = obtenerRutaAnterior();
    useTitulo(t('meta.contactTitle'), t('meta.contactDescription'));

    const datos = [
        { icono: TELEFONO, etiqueta: 'contact.phone', valor: CONTACTO.telefono, enlace: ENLACE_TELEFONO, tipo: 'phone' as const },
        { icono: CORREO, etiqueta: 'contact.email', valor: CONTACTO.correo, enlace: ENLACE_CORREO, tipo: 'email' as const }
    ];

    return (
        <main className="pagina-info pagina-contacto">
            {anterior && (
                <div className="barra-retorno">
                    <a href={`#${anterior}`} className="enlace-retorno">
                        <span>
                            <span>{t('routes.back')}</span>{' '}
                            <span className="texto-retorno-extra">{t('a11y.backToPrevious')}</span>
                        </span>
                    </a>
                </div>
            )}

            <PortadaInfo
                imagen="assets/imagenes/contacto.webp"
                alt={t('contactPage.bannerAlt')}
                titulo={t('contactPage.title')}
                texto={t('contact.intro')}
            />

            <div className="info-contenido contacto-grilla">
                <div className="contacto-principal">
                    <section className="tarjeta-info" aria-labelledby="titulo-contacto">
                        <h3 id="titulo-contacto">{t('contact.information')}</h3>
                        <ul className="datos-contacto-info">
                            {datos.map(d => (
                                <li key={d.etiqueta}>
                                    <span className="icono-dato" aria-hidden="true"><Icono camino={d.icono} lado={20} /></span>
                                    <span className="etiqueta-dato">{t(d.etiqueta)}</span>
                                    <DatoCopiable className="valor-dato" valor={d.valor} enlace={d.enlace} tipo={d.tipo} />
                                </li>
                            ))}
                            <li>
                                <span className="icono-dato" aria-hidden="true"><Icono camino={PERSONAS} lado={20} /></span>
                                <span className="etiqueta-dato">{t('info.followUs')}</span>
                                <span className="botones-redes">
                                    {REDES.map(red => (
                                        <a key={red.nombre} href={red.url} target="_blank" rel="noopener noreferrer" aria-label={t(red.pie)}>
                                            <Icono camino={red.icono} lado={17} />
                                        </a>
                                    ))}
                                </span>
                            </li>
                        </ul>
                    </section>

                    <FormularioContacto />
                </div>

                <div className="contacto-lateral">
                    <section className="tarjeta-info tarjeta-mapa" aria-labelledby="titulo-mapa-region">
                        <h3 id="titulo-mapa-region">{t('info.mapTitle')}</h3>
                        <p className="tarjeta-info-intro">{t('contactPage.regionValue')}</p>
                        <MapaRegion />
                    </section>

                    <section className="tarjeta-cta" aria-labelledby="titulo-destacado-contacto">
                        <span className="cta-icono" aria-hidden="true"><Trazo nombre="hoja" /></span>
                        <div>
                            <h3 id="titulo-destacado-contacto">{t('contactPage.businessTitle')}</h3>
                            <p>{t('info.businessCtaText')}</p>
                        </div>
                        <a href="#/sustentabilidad" className="boton-info">{t('contactPage.businessLink')}</a>
                    </section>
                </div>
            </div>
        </main>
    );
}

export default Contacto;
