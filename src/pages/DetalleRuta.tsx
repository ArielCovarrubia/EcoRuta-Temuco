import type { Ruta } from '../types/ruta';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta, traducirValor } from '../i18n/rutas';
import { useTitulo } from '../hooks/useTitulo';
import { obtenerRutaAnterior } from '../router';
import { recurso } from '../utils/recursos';
import { COMUNAS } from '../utils/comunas';
import { normalizarTexto } from '../utils/rutas';
import BotonFavorito from '../components/BotonFavorito';
import Mapa from '../components/Mapa';

function DetalleRuta({ ruta }: { ruta: Ruta }) {
    const { idioma, t } = useIdioma();
    const texto = textosRuta(ruta, idioma);
    const comuna = COMUNAS.find(c => c.clave === normalizarTexto(ruta.comuna)) ?? COMUNAS[0];
    const anterior = obtenerRutaAnterior();

    useTitulo(`${texto.nombre} | EcoRuta`, texto.breve);

    return (
        <main>
            <section className="detalle-ruta">
                <BotonFavorito id={ruta.id} className="btn-favorito-ficha" />
                <h2>{texto.nombre}</h2>
                <img src={recurso(ruta.imagen)} alt={texto.alt} loading="lazy" />
                <p>{texto.completa}</p>
                <p><strong>{t('routePage.locationLabel')}</strong> {ruta.comuna}, Chile</p>
                <p><strong>{t('routePage.durationLabel')}</strong> {ruta.horasSenderismo} {t('extra.hours')}</p>
                <p><strong>{t('modal.difficulty')}</strong> {traducirValor(ruta.dificultad, t)}</p>
                <p><strong>{t('modal.attractions')}</strong> {texto.atractivos.join(', ')}</p>

                <section className="seccion-mapa" style={{ margin: '1.5rem 0' }}>
                    <h2>{t('routes.mapTitle')}</h2>
                    <Mapa
                        latitud={ruta.ubicacionInicio.latitud}
                        longitud={ruta.ubicacionInicio.longitud}
                        titulo={texto.nombre}
                        detalle={t('routePage.startPoint')}
                        abrirGlobo
                    />
                </section>

                <a href={`#${anterior === `/${comuna.clave}` ? anterior : `/${comuna.clave}`}`} className="btn-ciudad">
                    {t('routes.back')}
                </a>
            </section>
        </main>
    );
}

export default DetalleRuta;
