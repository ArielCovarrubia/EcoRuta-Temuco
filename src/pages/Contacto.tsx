import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import { useTitulo } from '../hooks/useTitulo';
import { obtenerRutaAnterior } from '../router';
import { COMPARTIR, CORREO, Icono, REDES, TELEFONO, UBICACION } from '../components/Iconos';
import Imagen from '../components/Imagen';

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
        <div className="tarjeta-formulario">
            <h3>{t('contact.formTitle')}</h3>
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
        </div>
    );
}

function Contacto() {
    const { t } = useIdioma();
    const anterior = obtenerRutaAnterior();
    useTitulo(t('meta.contactTitle'), t('meta.contactDescription'));

    const datos = [
        { icono: UBICACION, etiqueta: 'routes.location', valor: 'contactPage.regionValue' },
        { icono: TELEFONO, etiqueta: 'contact.phone', valor: 'contact.pending' },
        { icono: CORREO, etiqueta: 'contact.email', valor: 'contact.pending' }
    ];

    return (
        <main className="contenedor-principal">
            {anterior && (
                <a href={`#${anterior}`} className="enlace-retorno">
                    <span>
                        <span>{t('routes.back')}</span>{' '}
                        <span className="texto-retorno-extra">{t('a11y.backToPrevious')}</span>
                    </span>
                </a>
            )}

            <section className="baner" aria-label={t('a11y.banner')}>
                <Imagen camino="assets/imagenes/contacto.webp" alt={t('contactPage.bannerAlt')} className="baner-img" sizes="(min-width: 1360px) 1320px, 100vw" prioridad />
                <div className="contenido-baner">
                    <h2 id="titulo-baner">{t('contactPage.title')}</h2>
                    <p>{t('contact.intro')}</p>
                </div>
            </section>

            <section className="contacto" aria-labelledby="titulo-contacto">
                <h2 id="titulo-contacto">{t('contact.information')}</h2>
                <ul className="datos-contacto">
                    {datos.map(d => (
                        <li className="dato-contacto" key={d.etiqueta}>
                            <span className="icono-dato" aria-hidden="true"><Icono camino={d.icono} /></span>
                            <p className="etiqueta-dato">{t(d.etiqueta)}</p>
                            <p className="valor-dato">{t(d.valor)}</p>
                        </li>
                    ))}
                    <li className="dato-contacto">
                        <span className="icono-dato" aria-hidden="true"><Icono camino={COMPARTIR} /></span>
                        <p className="etiqueta-dato">{t('footer.followUs')}</p>
                        <div className="botones-redes">
                            {REDES.map(red => (
                                <a key={red.nombre} href={red.url} target="_blank" rel="noopener noreferrer" aria-label={t(red.pie)}>
                                    <Icono camino={red.icono} lado={18} />
                                </a>
                            ))}
                        </div>
                    </li>
                </ul>
                <FormularioContacto />
            </section>

            <section className="destacado" aria-labelledby="titulo-destacado-contacto">
                <h2 id="titulo-destacado-contacto">{t('contactPage.businessTitle')}</h2>
                <article className="carta-horizontal">
                    <Imagen camino="assets/imagenes/araucania.webp" alt={t('contactPage.businessAlt')} sizes="(max-width: 600px) 100vw, 85px" />
                    <div className="contenido-carta">
                        <h3>{t('contactPage.businessCardTitle')}</h3>
                        <p>{t('contactPage.businessCardText')}</p>
                    </div>
                    <a href="#/sustentabilidad" className="carta-btn">{t('contactPage.businessLink')}</a>
                </article>
            </section>
        </main>
    );
}

export default Contacto;
