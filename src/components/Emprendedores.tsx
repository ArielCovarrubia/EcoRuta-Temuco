import { useEffect, useRef, useState } from 'react';
import { obtenerEmprendedoresApi } from '../services/emprendedoresApi';
import type { Emprendedor } from '../types/Emprendedor';
import { useIdioma, buscarTraduccion } from '../i18n/IdiomaContext';
import { normalizarTexto } from '../utils/rutas';
import { recurso } from '../utils/recursos';
import { FOTOS_EMPRENDEDORES } from '../utils/fotosEmprendedores';
import { Trazo } from './Iconos';
import { useRutas } from '../context/RutasContext';
import { useVisible } from '../hooks/useVisible';

/** Clave de traducción a partir de un texto: minúsculas, sin tildes y con guiones. */
function claveDescripcion(texto: string): string {
    return normalizarTexto(texto)
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60);
}

function Emprendedores({ comuna }: { comuna: string }) {
    const { idioma, t } = useIdioma();
    const [lista, setLista] = useState<Emprendedor[] | null>(null);
    const [error, setError] = useState(false);
    const contenedor = useRef<HTMLDivElement>(null);
    // La sección está debajo de las rutas: se piden los datos (y sus fotos) cuando el visitante
    // se acerca, y no mientras las tarjetas de rutas todavía no ocupan su lugar.
    const { cargando } = useRutas();
    const activo = useVisible(contenedor, !cargando);

    useEffect(() => {
        if (!activo) return;
        let vigente = true;
        setLista(null);
        setError(false);
        obtenerEmprendedoresApi()
            .then(datos => {
                if (!vigente) return;
                setLista(datos.filter(e => normalizarTexto(e.ubicacion) === normalizarTexto(comuna)));
            })
            .catch(() => { if (vigente) setError(true); });
        return () => { vigente = false; };
    }, [comuna, activo]);

    const nombre = (e: Emprendedor) =>
        buscarTraduccion(idioma, `entrepreneurNames.${claveDescripcion(e.nombre)}`) || e.nombre;

    const descripcion = (e: Emprendedor) =>
        (idioma === 'en' && e.descripcionEn) ||
        buscarTraduccion(idioma, `entrepreneurDescriptions.${claveDescripcion(e.descripcion)}`) ||
        e.descripcion;

    return (
        <div ref={contenedor} id="contenedor-emprendedores" className="grilla-emprendedores">
            {error && <p className="mensaje-error">{t('routes.error')}</p>}
            {!error && !lista && <p className="mensaje-estado mensaje-cargando">{t('routes.loading')}</p>}
            {lista?.length === 0 && <p className="mensaje-info">{t('routes.empty')}</p>}
            {lista?.map(emp => {
                const foto = emp.imagen || FOTOS_EMPRENDEDORES[Number(emp.id)];
                const titulo = nombre(emp);

                return (
                    <article className="emprendedor" key={emp.id}>
                        <div className="emprendedor-foto">
                            {foto ? (
                                <img src={/^https?:/.test(foto) ? foto : recurso(foto)} alt={titulo} loading="lazy" decoding="async" />
                            ) : (
                                <p className="foto-pendiente"><Trazo nombre="foto" />{t('extra.photoPending')}</p>
                            )}
                        </div>
                        <div className="emprendedor-info">
                            <h3>{titulo}</h3>
                            <ul className="emprendedor-datos">
                                <li><Trazo nombre="pin" /><span className="sr-only">{t('routes.location')}: </span>{emp.ubicacion}</li>
                                <li><Trazo nombre="hoja" />{t('routes.score')}: {emp.puntajeSustentable} / 12</li>
                            </ul>
                            <p className="emprendedor-descripcion">{descripcion(emp)}</p>
                            <div className="emprendedor-acciones">
                                <a
                                    href={`https://wa.me/${String(emp.whatsapp ?? '').replace(/\D/g, '')}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-whatsapp"
                                    aria-label={`WhatsApp: ${titulo}`}
                                >
                                    <Trazo nombre="telefono" />WhatsApp
                                </a>
                            </div>
                            {emp.redesSociales && <p className="emprendedor-redes">{emp.redesSociales}</p>}
                        </div>
                    </article>
                );
            })}
        </div>
    );
}

export default Emprendedores;
