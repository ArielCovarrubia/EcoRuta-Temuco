import { useEffect, useState } from 'react';
import { consultarClima } from '../services/climaApi';
import type { DatosClima } from '../services/climaApi';

export type EstadoClima =
    | { tipo: 'consultando' }
    | { tipo: 'error' }
    | { tipo: 'datos'; datos: DatosClima };

export interface Lugar {
    latitud: number;
    longitud: number;
    nombre: string;
}

const VIGENCIA = 10 * 60 * 1000;
const consultas = new Map<string, { momento: number; pedido: Promise<DatosClima> }>();

/** Varias partes de la página piden el mismo lugar (destacada, tarjeta, ventana): se consulta una vez. */
function pedirClima(latitud: number, longitud: number, nombre: string): Promise<DatosClima> {
    const clave = `${latitud},${longitud},${nombre}`;
    const previa = consultas.get(clave);
    if (previa && Date.now() - previa.momento < VIGENCIA) return previa.pedido;

    const pedido = consultarClima(latitud, longitud, nombre);
    consultas.set(clave, { momento: Date.now(), pedido });
    pedido.catch(() => consultas.delete(clave));
    return pedido;
}

/** Clima actual de un lugar (HU-04). Con activo = false todavía no se consulta. */
export function useClima({ latitud, longitud, nombre }: Lugar, activo = true): EstadoClima {
    const [estado, setEstado] = useState<EstadoClima>({ tipo: 'consultando' });

    useEffect(() => {
        if (!activo) return;
        let vigente = true;
        setEstado({ tipo: 'consultando' });
        pedirClima(latitud, longitud, nombre)
            .then(datos => { if (vigente) setEstado({ tipo: 'datos', datos }); })
            .catch(() => { if (vigente) setEstado({ tipo: 'error' }); });
        return () => { vigente = false; };
    }, [latitud, longitud, nombre, activo]);

    return estado;
}
