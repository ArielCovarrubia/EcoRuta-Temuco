import { useEffect, useRef } from 'react';
import type { Ruta } from '../types/ruta';
import { useRutas } from '../context/RutasContext';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta, traducirValor } from '../i18n/rutas';
import { useFocoAtrapado } from '../hooks/useFocoAtrapado';
import { recurso } from '../utils/recursos';
import { formatearInicio } from '../utils/fechas';
import BotonFavorito from './BotonFavorito';
import { FormularioInscripcion } from './FormularioInscripcion';

function DetalleRutaModal({ ruta, alCerrar }: { ruta: Ruta; alCerrar: () => void }) {
    const { idioma, t } = useIdioma();
    const { rutas, origen } = useRutas();
    const texto = textosRuta(ruta, idioma);
    const fondo = useRef<HTMLDivElement>(null);

    useFocoAtrapado(fondo, true, alCerrar);

    useEffect(() => {
        document.body.classList.add('modal-abierto');
        return () => document.body.classList.remove('modal-abierto');
    }, []);

    const datos: [string, string][] = [
        ['modal.difficulty', traducirValor(ruta.dificultad, t)],
        ['modal.activityType', traducirValor(ruta.tipoActividad, t)],
        ['modal.startTime', formatearInicio(ruta, idioma)],
        ['modal.duration', `${ruta.horasSenderismo} ${t('extra.hours')} (${ruta.distanciaKm} km)`],
        ['modal.location', `${t('extra.startPlace')}: ${ruta.ubicacionInicio.nombre}. ${t('extra.endPlace')}: ${ruta.ubicacionFin.nombre}`],
        ['modal.attractions', texto.atractivos.join(', ')]
    ];

    return (
        <div
            ref={fondo}
            id="modal-detalle-ruta"
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-titulo-ruta"
            onClick={e => { if (e.target === e.currentTarget) alCerrar(); }}
        >
            <div className="modal-contenido">
                <button type="button" id="btn-cerrar-modal" className="modal-btn-cerrar" aria-label={t('a11y.closeModal')} onClick={alCerrar}>
                    ×
                </button>
                <div className="modal-encabezado">
                    <h2 id="modal-titulo-ruta">{texto.nombre}</h2>
                    <BotonFavorito id={ruta.id} idElemento="btn-favorito-modal" />
                </div>
                <div className="modal-cuerpo">
                    <img id="modal-img-ruta" className="modal-img" src={recurso(ruta.imagen)} alt="" loading="lazy" />
                    <p className="modal-descripcion">{texto.completa}</p>
                    <ul className="modal-detalles-lista">
                        {datos.map(([clave, valor]) => (
                            <li key={clave}><strong>{t(clave)}</strong> <span>{valor}</span></li>
                        ))}
                    </ul>
                    <p><a href={`#/ruta/${ruta.id}`} className="btn-ciudad" onClick={alCerrar}>{t('routes.viewMore')}</a></p>
                    <FormularioInscripcion key={ruta.id} rutas={rutas} rutaIdInicial={ruta.id} origen={origen} />
                </div>
            </div>
        </div>
    );
}

export default DetalleRutaModal;
