import { lazy, Suspense, useEffect } from 'react';
import { useUbicacion } from './router';
import { useRutas } from './context/RutasContext';
import { useIdioma } from './i18n/IdiomaContext';
import { COMUNAS } from './utils/comunas';
import { normalizarTexto } from './utils/rutas';
import Header from './components/Header';
import Footer from './components/Footer';
import AvisoCookies from './components/AvisoCookies';
import Emergencia from './components/Emergencia';
import Inicio from './pages/Inicio';
import Ciudad from './pages/Ciudad';
import NoEncontrada from './pages/NoEncontrada';

// Inicio y las comunas son las páginas de entrada y van en el paquete principal; el resto
// se descarga recién cuando se visita, para no cargar código que esa vista no usa.
// La página de una ruta, ya descargada, se usa directo: así React no la "suspende" y no
// agrega la espera mínima que impone al reemplazar el aviso de carga.
let DetalleRutaLista: typeof import('./pages/DetalleRuta').default | null = null;
const cargarDetalleRuta = () => import('./pages/DetalleRuta').then(modulo => {
    DetalleRutaLista = modulo.default;
    return modulo;
});
const DetalleRutaDiferida = lazy(cargarDetalleRuta);
// Una vez usada la versión diferida se mantiene: cambiar de componente reiniciaría la página
// (por ejemplo, lo escrito en el formulario).
let usarDiferida = false;
function componenteDetalleRuta() {
    if (DetalleRutaLista && !usarDiferida) return DetalleRutaLista;
    usarDiferida = true;
    return DetalleRutaDiferida;
}
// Si se abre directo la página de una ruta, su código se pide de inmediato, junto con las rutas.
if (window.location.hash.startsWith('#/ruta/')) cargarDetalleRuta();
const Contacto = lazy(() => import('./pages/Contacto'));
const Sustentabilidad = lazy(() => import('./pages/Sustentabilidad'));
const Puntaje = lazy(() => import('./pages/Puntaje'));
const MisInscripciones = lazy(() => import('./pages/MisInscripciones'));

/** Decide qué página mostrar y qué título lleva la cabecera. */
function usePagina() {
    const { ruta } = useUbicacion();
    const { rutas, cargando } = useRutas();
    const { t } = useIdioma();

    if (ruta === '/') return { titulo: 'EcoRuta Araucanía', pagina: <Inicio /> };

    const comuna = COMUNAS.find(c => ruta === `/${c.clave}`);
    if (comuna) {
        return { titulo: `EcoRuta ${comuna.nombre}`, pagina: <Ciudad key={comuna.clave} comuna={comuna} /> };
    }

    if (ruta === '/contacto') return { titulo: 'EcoRuta Contacto', pagina: <Contacto /> };
    if (ruta === '/sustentabilidad') return { titulo: 'EcoRuta Sustentabilidad', pagina: <Sustentabilidad /> };
    if (ruta === '/mis-inscripciones') return { titulo: 'EcoRuta', pagina: <MisInscripciones /> };
    if (ruta === '/herramientas/puntaje') return { titulo: 'EcoRuta', pagina: <Puntaje /> };

    const detalle = ruta.match(/^\/ruta\/(\d+)$/);
    if (detalle) {
        if (cargando) {
            return {
                titulo: 'EcoRuta',
                pagina: <main className="pagina-cargando"><p role="status" className="mensaje-cargando-api">{t('extra.loadingRoutes')}</p></main>
            };
        }
        const encontrada = rutas.find(r => r.id === Number(detalle[1]));
        if (encontrada) {
            const DetalleRuta = componenteDetalleRuta();
            const nombre = COMUNAS.find(c => c.clave === normalizarTexto(encontrada.comuna))?.nombre;
            return {
                titulo: nombre ? `EcoRuta ${nombre}` : 'EcoRuta',
                pagina: <DetalleRuta key={encontrada.id} ruta={encontrada} />
            };
        }
        return { titulo: 'EcoRuta', pagina: <NoEncontrada mensaje="extra.routeNotFound" /> };
    }

    return { titulo: 'EcoRuta', pagina: <NoEncontrada mensaje="extra.notFoundText" /> };
}

function App() {
    const { ruta } = useUbicacion();
    const { titulo, pagina } = usePagina();

    useEffect(() => { window.scrollTo(0, 0); }, [ruta]);

    return (
        <>
            <Header titulo={titulo} esInicio={ruta === '/'} />
            <Suspense fallback={<main className="pagina-cargando" aria-busy="true" />}>
                {pagina}
            </Suspense>
            <Footer />
            <Emergencia />
            <AvisoCookies />
        </>
    );
}

export default App;
