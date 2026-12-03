import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { obtenerRutasApi, rutasDeRespaldo } from '../services/rutasApi';
import type { Ruta } from '../types/ruta';

interface EstadoRutas {
    rutas: Ruta[];
    /** null mientras se muestran los datos de respaldo a la espera de la API. */
    origen: 'api' | 'respaldo' | null;
    cargando: boolean;
    /** true mientras se espera que el servidor "dormido" termine de despertar. */
    reintentando: boolean;
}

const RutasContext = createContext<EstadoRutas>({
    rutas: [], origen: null, cargando: true, reintentando: false
});

export function ProveedorRutas({ children }: { children: ReactNode }) {
    const [estado, setEstado] = useState<EstadoRutas>({
        rutas: [], origen: null, cargando: true, reintentando: false
    });

    useEffect(() => {
        let vigente = true;
        let respondio = false;

        // Al abrir directo la página de una ruta, se muestra con el respaldo (el mismo catálogo
        // que publica la API) mientras la API responde, en vez de esperar con la página vacía.
        if (window.location.hash.startsWith('#/ruta/')) {
            rutasDeRespaldo()
                .then(rutas => {
                    if (vigente && !respondio) setEstado({ rutas, origen: null, cargando: false, reintentando: false });
                })
                .catch(() => { /* se sigue esperando a la API */ });
        }

        async function cargar() {
            const primero = await obtenerRutasApi();
            respondio = true;
            if (!vigente) return;
            const reintentar = primero.origen === 'respaldo';
            setEstado({ ...primero, cargando: false, reintentando: reintentar });
            if (!reintentar) return;

            // Los planes gratuitos tardan cerca de un minuto en despertar.
            const segundo = await obtenerRutasApi(undefined, 75000);
            if (!vigente) return;
            setEstado({ ...segundo, cargando: false, reintentando: false });
        }

        cargar();
        return () => { vigente = false; };
    }, []);

    return <RutasContext.Provider value={estado}>{children}</RutasContext.Provider>;
}

export const useRutas = () => useContext(RutasContext);
