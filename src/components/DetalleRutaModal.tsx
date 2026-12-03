import { useEffect, useRef } from 'react';
import type { Ruta } from '../types/ruta';
import { useRutas } from '../context/RutasContext';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta } from '../i18n/rutas';
import { useFocoAtrapado } from '../hooks/useFocoAtrapado';
import BotonFavorito from './BotonFavorito';
import { FormularioInscripcion } from './FormularioInscripcion';
import ResumenRuta from './ResumenRuta';
import MapaRuta from './MapaRuta';
import ClimaRuta from './ClimaRuta';
import Imagen from './Imagen';
import PreparacionRuta from './PreparacionRuta';
import { Trazo } from './Iconos';

function DetalleRutaModal({ ruta, alCerrar }: { ruta: Ruta; alCerrar: () => void }) {
    const { idioma, t } = useIdioma();
    const { origen } = useRutas();
    const texto = textosRuta(ruta, idioma);
    const fondo = useRef<HTMLDivElement>(null);

    useFocoAtrapado(fondo, true, alCerrar);

    useEffect(() => {
        document.body.classList.add('modal-abierto');
        return () => document.body.classList.remove('modal-abierto');
    }, []);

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
            <div className="modal-contenido modal-ruta">
                <button type="button" id="btn-cerrar-modal" className="modal-btn-cerrar" aria-label={t('a11y.closeModal')} onClick={alCerrar}>
                    ×
                </button>
                <div className="modal-encabezado">
                    <h2 id="modal-titulo-ruta"><Trazo nombre="hoja" />{texto.nombre}</h2>
                    <BotonFavorito id={ruta.id} idElemento="btn-favorito-modal" />
                </div>
                <div className="modal-cuerpo columnas-ruta">
                    <div>
                        <div className="modal-foto">
                            <Imagen id="modal-img-ruta" className="modal-img" camino={ruta.imagen} alt="" sizes="(min-width: 1100px) 580px, 100vw" />
                            <ClimaRuta ruta={ruta} />
                        </div>
                        <p className="modal-descripcion">{texto.destacado ?? texto.completa}</p>
                        <ResumenRuta ruta={ruta} />
                        <MapaRuta ruta={ruta} />
                        <p><a href={`#/ruta/${ruta.id}`} className="btn-ciudad" onClick={alCerrar}>{t('extra.moreDetails')}</a></p>
                    </div>
                    <div>
                        <PreparacionRuta ruta={ruta} plegable />
                        <FormularioInscripcion key={ruta.id} ruta={ruta} origen={origen} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DetalleRutaModal;
