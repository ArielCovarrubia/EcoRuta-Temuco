import { useRef } from 'react';
import type { Ruta } from '../types/ruta';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta, traducirValor } from '../i18n/rutas';
import { useClimaRuta } from '../hooks/useClimaRuta';
import { useVisible } from '../hooks/useVisible';
import BotonFavorito from './BotonFavorito';
import ChipClima from './ChipClima';
import Imagen from './Imagen';
import { claseNivel } from './ResumenRuta';
import { AvisoEquipo } from './PreparacionRuta';

interface TarjetaRutaProps {
    ruta: Ruta;
    alAbrir: (ruta: Ruta) => void;
}

/** Tarjeta fotográfica: toda ella abre la ventana; el botón sirve además para el teclado. */
function TarjetaRuta({ ruta, alAbrir }: TarjetaRutaProps) {
    const { idioma, t } = useIdioma();
    const texto = textosRuta(ruta, idioma);
    const carta = useRef<HTMLElement>(null);
    // El clima de cada tarjeta se pide cuando la tarjeta se acerca a la pantalla.
    const { clima } = useClimaRuta(ruta, useVisible(carta));

    return (
        <article ref={carta} className="carta" onClick={() => alAbrir(ruta)}>
            <div className="carta-foto">
                <Imagen className="ruta-img" camino={ruta.imagen} alt={texto.alt} sizes="(min-width: 1000px) 400px, (min-width: 640px) 50vw, 100vw" />
                <ChipClima clima={clima} />
                <BotonFavorito id={ruta.id} />
            </div>
            <h3>{texto.nombre}</h3>
            <p className={`carta-datos ${claseNivel(ruta.dificultad)}`}>
                <span className="punto-nivel" aria-hidden="true" />
                <span className="sr-only">{t('modal.difficulty')} </span>
                {traducirValor(ruta.dificultad, t)}
                {ruta.distanciaKm > 0 && ` · ${ruta.distanciaKm} km`}
            </p>
            <p className="carta-resumen">{texto.breve}</p>
            <AvisoEquipo ruta={ruta} />
            <button
                type="button"
                className="carta-accion"
                aria-haspopup="dialog"
                onClick={e => { e.stopPropagation(); e.currentTarget.focus(); alAbrir(ruta); }}
            >
                {t('extra.viewAndBook')}<span className="sr-only">: {texto.nombre}</span>
            </button>
        </article>
    );
}

export default TarjetaRuta;
