import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { obtenerRutasApi } from '../services/rutasApi';
import type { Ruta } from '../types/ruta';

interface EstadoRutas {
    rutas: Ruta[];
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

        async function cargar() {
            const primero = await obtenerRutasApi();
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
