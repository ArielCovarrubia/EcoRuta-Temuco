import { useState } from 'react';
import type { Ruta } from '../types/ruta';
import type { InfoComuna } from '../utils/comunas';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta } from '../i18n/rutas';
import { tieneCoordenadas } from '../utils/rutas';
import Mapa from './Mapa';
import type { PuntoMapa } from './Mapa';

/** Mapa con un punto numerado por cada ruta de la comuna. */
function MapaComuna({ comuna, rutas }: { comuna: InfoComuna; rutas: Ruta[] }) {
    const { idioma, t } = useIdioma();
    const [seleccion, setSeleccion] = useState<{ indice: number; acercar: boolean } | null>(null);
    let sinUbicacion = 0;

    const puntos: PuntoMapa[] = rutas.map((ruta, i) => {
        const texto = textosRuta(ruta, idioma);
        const conocida = tieneCoordenadas(ruta.ubicacionInicio);
        // Los puntos sin ubicación se separan un poco para que no queden uno sobre otro.
        const lugar = conocida
            ? ruta.ubicacionInicio
            : { latitud: comuna.latitud, longitud: comuna.longitud + 0.004 * sinUbicacion++ };

        return {
            latitud: lugar.latitud,
            longitud: lugar.longitud,
            marca: String(i + 1),
            titulo: texto.nombre,
            detalle: !conocida
                ? t('extra.referencePoint', { city: comuna.nombre })
                : ruta.ubicacionAproximada ? `${texto.inicio}. ${t('extra.approx')}` : texto.inicio,
            referencial: !conocida,
            enlace: { href: `#/ruta/${ruta.id}`, texto: t('extra.viewRoute') }
        };
    });

    const elegida = seleccion ? puntos[seleccion.indice] : undefined;
    const marca = (punto: PuntoMapa) => (
        <span className={`marcador-ruta${punto.referencial ? ' referencial' : ''}`}>{punto.marca}</span>
    );

    return (
        <section className="seccion-mapa" aria-labelledby="titulo-mapa">
            <div className="mapa-cabecera">
                <h2 id="titulo-mapa">{t('extra.cityMap', { city: comuna.nombre })}</h2>
                {puntos.length > 0 && (
                    <button type="button" className="btn-ver-todas" onClick={() => setSeleccion(null)}>
                        {t('extra.showAll')}
                    </button>
                )}
            </div>
            {puntos.length > 0 && (
                <>
                    <div className="mapa-cuerpo">
                        <ol className="leyenda-mapa" aria-label={t('extra.routeList')}>
                            {puntos.map((punto, i) => (
                                <li key={rutas[i].id} className={seleccion?.indice === i ? 'activa' : undefined}>
                                    <button
                                        type="button"
                                        aria-pressed={seleccion?.indice === i}
                                        onClick={() => setSeleccion({ indice: i, acercar: true })}
                                    >
                                        {marca(punto)}
                                        <span>
                                            {punto.titulo}
                                            {punto.referencial && <small> ({t('extra.toConfirm')})</small>}
                                        </span>
                                    </button>
                                    <a href={punto.enlace!.href} aria-label={`${punto.enlace!.texto}: ${punto.titulo}`}>
                                        {punto.enlace!.texto} <span aria-hidden="true">→</span>
                                    </a>
                                </li>
                            ))}
                        </ol>
                        <div className="mapa-lado">
                            <Mapa puntos={puntos} seleccion={seleccion} alSeleccionar={indice => setSeleccion({ indice, acercar: false })} />
                        </div>
                    </div>
                    <div className="mapa-seleccion" aria-live="polite">
                        {elegida ? (
                            <>
                                <p>
                                    <strong>{t('extra.selectedRoute')}</strong> {marca(elegida)} <span>{elegida.titulo}</span>
                                </p>
                                <a href={elegida.enlace!.href}>{elegida.enlace!.texto}</a>
                            </>
                        ) : (
                            <p>{t('extra.chooseRoute')}</p>
                        )}
                    </div>
                </>
            )}
        </section>
    );
}

export default MapaComuna;
