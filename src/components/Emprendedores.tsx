import { useEffect, useState } from 'react';
import { obtenerEmprendedoresApi } from '../services/emprendedoresApi';
import type { Emprendedor } from '../types/Emprendedor';
import { useIdioma, buscarTraduccion } from '../i18n/IdiomaContext';
import { normalizarTexto } from '../utils/rutas';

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

    useEffect(() => {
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
    }, [comuna]);

    const descripcion = (e: Emprendedor) =>
        (idioma === 'en' && e.descripcionEn) ||
        buscarTraduccion(idioma, `entrepreneurDescriptions.${claveDescripcion(e.descripcion)}`) ||
        e.descripcion;

    return (
        <div id="contenedor-emprendedores" className="grilla-ciudades">
            {error && <p className="mensaje-error">{t('routes.error')}</p>}
            {!error && !lista && <p className="mensaje-estado mensaje-cargando">{t('routes.loading')}</p>}
            {lista?.length === 0 && <p className="mensaje-info">{t('routes.empty')}</p>}
            {lista?.map(emp => (
                <article className="carta-ciudad" key={emp.id}>
                    <h3>{emp.nombre}</h3>
                    <p><strong>{t('routes.location')}:</strong> {emp.ubicacion}</p>
                    <p>{descripcion(emp)}</p>
                    <p><strong>{t('routes.score')}:</strong> {emp.puntajeSustentable} / 12</p>
                    <div className="contacto-emprendedor" style={{ marginTop: '0.8rem', textAlign: 'center' }}>
                        <a
                            href={`https://wa.me/${String(emp.whatsapp ?? '').replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-ciudad"
                        >
                            WhatsApp
                        </a>
                        <p style={{ fontSize: '0.8rem', marginTop: '0.4rem', color: '#4a5568' }}>{emp.redesSociales}</p>
                    </div>
                </article>
            ))}
        </div>
    );
}

export default Emprendedores;
