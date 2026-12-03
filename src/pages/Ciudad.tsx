import { lazy, Suspense, useEffect, useState } from 'react';
import { useRutas } from '../context/RutasContext';
import { useIdioma } from '../i18n/IdiomaContext';
import { useFavoritos } from '../context/FavoritosContext';
import { useTitulo } from '../hooks/useTitulo';
import { reemplazarConsulta, useUbicacion } from '../router';
import { filtrarRutas, obtenerRutaDelDia } from '../utils/rutas';
import type { InfoComuna } from '../utils/comunas';
import type { Ruta } from '../types/ruta';
import FiltrosRutas, { ACTIVIDADES, DIFICULTADES } from '../components/FiltrosRutas';
import type { Filtros } from '../components/FiltrosRutas';
import TarjetaRuta from '../components/TarjetaRuta';
import Emprendedores from '../components/Emprendedores';
import EstadoApi from '../components/EstadoApi';
import Imagen from '../components/Imagen';
import RutaDestacada from '../components/RutaDestacada';

// El mapa queda al final de la página y la ventana de una ruta se abre con un clic:
// ambos se descargan aparte para no retrasar la portada.
const MapaComuna = lazy(() => import('../components/MapaComuna'));
const DetalleRutaModal = lazy(() => import('../components/DetalleRutaModal'));

// Solo se aceptan valores conocidos: una dirección manipulada no produce estados inválidos.
function sanear(dificultad: unknown, actividad: unknown, favoritas: unknown): Filtros {
    return {
        dificultad: DIFICULTADES.find(v => v === dificultad) ?? '',
        actividad: ACTIVIDADES.find(v => v === actividad) ?? '',
        favoritas: favoritas === true || favoritas === '1'
    };
}

/** Prioridad al restaurar los filtros: dirección > sesión > sin filtros. */
function filtrosIniciales(consulta: URLSearchParams, clave: string): Filtros {
    if (consulta.has('dificultad') || consulta.has('actividad') || consulta.has('favoritas')) {
        return sanear(consulta.get('dificultad'), consulta.get('actividad'), consulta.get('favoritas'));
    }
    try {
        const datos = JSON.parse(sessionStorage.getItem(clave) || '{}');
        return sanear(datos.dificultad, datos.actividad, datos.favoritas);
    } catch {
        return sanear('', '', false);
    }
}

function Ciudad({ comuna }: { comuna: InfoComuna }) {
    const { t } = useIdioma();
    const { rutas, cargando } = useRutas();
    const { ruta: direccion, consulta } = useUbicacion();
    const almacen = `ecoruta.filtros.${comuna.clave}`;
    const [filtros, setFiltros] = useState(() => filtrosIniciales(consulta, almacen));
    const [abierta, setAbierta] = useState<Ruta | null>(null);
    const { favoritos } = useFavoritos();

    useTitulo(`EcoRuta ${comuna.nombre}`, t(`meta.${comuna.clave}Description`));

    useEffect(() => {
        const nueva = new URLSearchParams();
        if (filtros.dificultad) nueva.set('dificultad', filtros.dificultad);
        if (filtros.actividad) nueva.set('actividad', filtros.actividad);
        if (filtros.favoritas) nueva.set('favoritas', '1');
        reemplazarConsulta(direccion, nueva);
        try {
            if (nueva.toString()) sessionStorage.setItem(almacen, JSON.stringify(filtros));
            else sessionStorage.removeItem(almacen);
        } catch { /* la dirección sigue funcionando */ }
    }, [filtros, direccion, almacen]);

    const deLaComuna = filtrarRutas(rutas, { comuna: comuna.nombre });
    const visibles = filtrarRutas(deLaComuna, {
        dificultad: filtros.dificultad,
        tipoActividad: filtros.actividad
    }).filter(r => !filtros.favoritas || favoritos.includes(r.id));
    const sinFavoritas = filtros.favoritas && !deLaComuna.some(r => favoritos.includes(r.id));
    const delDia = obtenerRutaDelDia(rutas, comuna.nombre);

    return (
        <main className="pagina-ciudad">
            <section className="hero-ciudad" aria-labelledby="titulo-baner">
                <Imagen camino={`assets/imagenes/baner-${comuna.clave}.webp`} alt={t(`${comuna.clave}.bannerAlt`)} className="hero-img" sizes="100vw" prioridad />
                <div className="hero-texto">
                    <h2 id="titulo-baner">{t(`${comuna.clave}.title`)}</h2>
                    <p>{t(`${comuna.clave}.description`)}</p>
                </div>
            </section>

            <div className="ciudad-contenido">
                {delDia
                    ? <RutaDestacada key={delDia.id} ruta={delDia} />
                    /* Reserva el alto mientras llegan las rutas: así la lista no salta. */
                    : cargando && <div className="destacado destacado-panel destacado-cargando" aria-hidden="true" />}

                <section className="rutas" aria-labelledby="titulo-rutas">
                    <div className="rutas-resumen">
                        {!cargando && (
                            <p className="rutas-cantidad" role="status">
                                {t(visibles.length === 1 ? 'extra.routeAvailable' : 'extra.routesAvailable', { n: visibles.length })}
                            </p>
                        )}
                        <EstadoApi />
                    </div>
                    <div className="contenedor-buscador">
                        <FiltrosRutas filtros={filtros} alCambiar={setFiltros} />
                    </div>
                    <h2 id="titulo-rutas">{t('extra.routesTitle')}</h2>
                    {!cargando && visibles.length === 0 && (
                        <p className="mensaje-no-resultados" role="status">
                            {sinFavoritas ? t('extra.noFavorites', { city: comuna.nombre }) : t('routes.noResults')}
                        </p>
                    )}
                    <div className="cartas-img">
                        {visibles.map(r => (
                            <TarjetaRuta key={r.id} ruta={r} alAbrir={setAbierta} />
                        ))}
                    </div>
                </section>

                <section className="seccion-emprendedores" aria-labelledby="titulo-emprendedores">
                    <h2 id="titulo-emprendedores">{t('routes.entrepreneurs')}</h2>
                    <Emprendedores comuna={comuna.nombre} />
                </section>

                <Suspense fallback={null}>
                    <MapaComuna key={comuna.clave} comuna={comuna} rutas={deLaComuna} />
                </Suspense>
            </div>

            {abierta && (
                <Suspense fallback={null}>
                    <DetalleRutaModal ruta={abierta} alCerrar={() => setAbierta(null)} />
                </Suspense>
            )}
        </main>
    );
}

export default Ciudad;
