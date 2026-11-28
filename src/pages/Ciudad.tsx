import { useEffect, useState } from 'react';
import { useRutas } from '../context/RutasContext';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta } from '../i18n/rutas';
import { useClima } from '../hooks/useClima';
import { useTitulo } from '../hooks/useTitulo';
import { reemplazarConsulta, useUbicacion } from '../router';
import { filtrarRutas, obtenerRutaDelDia } from '../utils/rutas';
import { recurso } from '../utils/recursos';
import type { InfoComuna } from '../utils/comunas';
import type { Ruta } from '../types/ruta';
import FiltrosRutas, { ACTIVIDADES, DIFICULTADES } from '../components/FiltrosRutas';
import type { Filtros } from '../components/FiltrosRutas';
import TarjetaRuta from '../components/TarjetaRuta';
import DetalleRutaModal from '../components/DetalleRutaModal';
import Emprendedores from '../components/Emprendedores';
import EstadoApi from '../components/EstadoApi';
import Mapa from '../components/Mapa';

// Solo se aceptan valores conocidos: una dirección manipulada no produce estados inválidos.
function sanear(dificultad: unknown, actividad: unknown): Filtros {
    return {
        dificultad: DIFICULTADES.find(v => v === dificultad) ?? '',
        actividad: ACTIVIDADES.find(v => v === actividad) ?? ''
    };
}

/** Prioridad al restaurar los filtros: dirección > sesión > sin filtros. */
function filtrosIniciales(consulta: URLSearchParams, clave: string): Filtros {
    if (consulta.has('dificultad') || consulta.has('actividad')) {
        return sanear(consulta.get('dificultad'), consulta.get('actividad'));
    }
    try {
        const datos = JSON.parse(sessionStorage.getItem(clave) || '{}');
        return sanear(datos.dificultad, datos.actividad);
    } catch {
        return sanear('', '');
    }
}

function Ciudad({ comuna }: { comuna: InfoComuna }) {
    const { idioma, t } = useIdioma();
    const { rutas, cargando } = useRutas();
    const { ruta: direccion, consulta } = useUbicacion();
    const almacen = `ecoruta.filtros.${comuna.clave}`;
    const [filtros, setFiltros] = useState(() => filtrosIniciales(consulta, almacen));
    const [abierta, setAbierta] = useState<Ruta | null>(null);
    const clima = useClima(comuna);

    useTitulo(`EcoRuta ${comuna.nombre}`, t(`meta.${comuna.clave}Description`));

    useEffect(() => {
        const nueva = new URLSearchParams();
        if (filtros.dificultad) nueva.set('dificultad', filtros.dificultad);
        if (filtros.actividad) nueva.set('actividad', filtros.actividad);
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
    });
    const delDia = obtenerRutaDelDia(rutas, comuna.nombre);
    const textoDia = delDia && textosRuta(delDia, idioma);

    return (
        <main>
            <section className="baner" aria-label={t('a11y.banner')}>
                <img src={recurso(`assets/imagenes/baner-${comuna.clave}.webp`)} alt={t(`${comuna.clave}.bannerAlt`)} className="baner-img" loading="lazy" />
                <div className="contenido-baner">
                    <h2 id="titulo-baner">{t(`${comuna.clave}.title`)}</h2>
                    <p>{t(`${comuna.clave}.description`)}</p>
                </div>
            </section>

            <section className="rutas" aria-labelledby="titulo-rutas">
                <h2 id="titulo-rutas">{t('routes.popular')}</h2>
                <EstadoApi />
                <div className="contenedor-buscador">
                    <FiltrosRutas filtros={filtros} alCambiar={setFiltros} />
                    {!cargando && visibles.length === 0 && (
                        <p className="mensaje-no-resultados" role="status">{t('routes.noResults')}</p>
                    )}
                </div>
                <div className="cartas-img">
                    {visibles.map(r => (
                        <TarjetaRuta key={r.id} ruta={r} clima={clima} alAbrir={setAbierta} />
                    ))}
                </div>
            </section>

            <section className="seccion-emprendedores">
                <h2>{t('routes.entrepreneurs')}</h2>
                <Emprendedores comuna={comuna.nombre} />
            </section>

            {delDia && textoDia && (
                <section className="destacado" aria-labelledby="titulo-destacado">
                    <h2 id="titulo-destacado">{t('routes.recommended')}</h2>
                    <article className="carta-horizontal">
                        <img src={recurso(delDia.imagen)} alt={textoDia.alt} loading="lazy" />
                        <div className="contenido-carta">
                            <h3>{textoDia.nombre}</h3>
                            <p>{textoDia.breve}</p>
                        </div>
                        <a href={`#/ruta/${delDia.id}`} className="carta-btn" aria-label={t('a11y.featuredMore')}>
                            {t('routes.viewMore')}
                        </a>
                    </article>
                </section>
            )}

            <section className="seccion-mapa">
                <h2>{t('routes.mapTitle')}</h2>
                <Mapa
                    latitud={comuna.latitud}
                    longitud={comuna.longitud}
                    titulo={t(`${comuna.clave}.mapPopup`)}
                    detalle={t(`${comuna.clave}.mapDescription`)}
                    abrirGlobo={comuna.clave === 'temuco'}
                />
            </section>

            {abierta && <DetalleRutaModal ruta={abierta} alCerrar={() => setAbierta(null)} />}
        </main>
    );
}

export default Ciudad;
