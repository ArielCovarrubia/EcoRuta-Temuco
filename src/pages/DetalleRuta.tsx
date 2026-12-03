import type { Ruta } from '../types/ruta';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta } from '../i18n/rutas';
import { useTitulo } from '../hooks/useTitulo';
import { obtenerRutaAnterior } from '../router';
import { COMUNAS } from '../utils/comunas';
import { normalizarTexto } from '../utils/rutas';
import BotonFavorito from '../components/BotonFavorito';
import { useRutas } from '../context/RutasContext';
import { FichaDatos, RecorridoRuta } from '../components/ResumenRuta';
import MapaRuta from '../components/MapaRuta';
import ClimaSemanal from '../components/ClimaSemanal';
import { FormularioInscripcion } from '../components/FormularioInscripcion';
import Imagen from '../components/Imagen';
import PreparacionRuta from '../components/PreparacionRuta';

function DetalleRuta({ ruta }: { ruta: Ruta }) {
    const { idioma, t } = useIdioma();
    const texto = textosRuta(ruta, idioma);
    const { origen } = useRutas();
    const comuna = COMUNAS.find(c => c.clave === normalizarTexto(ruta.comuna)) ?? COMUNAS[0];
    const anterior = obtenerRutaAnterior();

    useTitulo(`${texto.nombre} | EcoRuta`, texto.breve);

    return (
        <main>
            <section className="detalle-ruta ficha" aria-labelledby="titulo-ruta">
                <div className="ficha-cabecera">
                    <h2 id="titulo-ruta">{texto.nombre}</h2>
                    <BotonFavorito id={ruta.id} className="btn-favorito-ficha" />
                </div>
                <Imagen className="ficha-img" camino={ruta.imagen} alt={texto.alt} sizes="(min-width: 1260px) 1140px, 100vw" prioridad />
                {ruta.creditoImagen && (
                    <p className="credito-imagen">
                        {ruta.fuenteImagen
                            ? <a href={ruta.fuenteImagen} target="_blank" rel="noopener noreferrer">{ruta.creditoImagen.replace(/^Foto:/, `${t('prep.photo')}:`)}</a>
                            : ruta.creditoImagen.replace(/^Foto:/, `${t('prep.photo')}:`)}
                    </p>
                )}

                <div className="ficha-barra">
                    <FichaDatos ruta={ruta} />
                    <button
                        type="button"
                        className="btn-ciudad btn-ir-inscripcion"
                        onClick={() => document.getElementById('inscripcion')?.scrollIntoView({ behavior: 'smooth' })}
                    >
                        {t('extra.signUp')}
                    </button>
                </div>

                <ClimaSemanal ruta={ruta} />

                <div className="columnas-ruta">
                    <div>
                        <h3>{t('extra.about')}</h3>
                        {texto.destacado && texto.destacado !== texto.completa && <p>{texto.destacado}</p>}
                        <p>{texto.completa}</p>
                        <PreparacionRuta ruta={ruta} />
                        <RecorridoRuta ruta={ruta} />
                        <MapaRuta ruta={ruta} />
                    </div>
                    <div id="inscripcion">
                        <FormularioInscripcion key={ruta.id} ruta={ruta} origen={origen} fechaPrimero />
                    </div>
                </div>

                <a href={`#${anterior === `/${comuna.clave}` ? anterior : `/${comuna.clave}`}`} className="btn-ciudad">
                    {t('routes.back')}
                </a>
            </section>
        </main>
    );
}

export default DetalleRuta;
