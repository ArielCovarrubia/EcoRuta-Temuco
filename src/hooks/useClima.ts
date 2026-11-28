import { useEffect, useState } from 'react';
import { consultarClima } from '../services/climaApi';
import type { DatosClima } from '../services/climaApi';
import type { InfoComuna } from '../utils/comunas';

export type EstadoClima =
    | { tipo: 'consultando' }
    | { tipo: 'error' }
    | { tipo: 'datos'; datos: DatosClima };

/** Una sola consulta por comuna, compartida por todas sus tarjetas (HU-04). */
export function useClima(comuna: InfoComuna): EstadoClima {
    const [estado, setEstado] = useState<EstadoClima>({ tipo: 'consultando' });

    useEffect(() => {
        let vigente = true;
        setEstado({ tipo: 'consultando' });
        consultarClima(comuna.latitud, comuna.longitud, comuna.nombre)
            .then(datos => { if (vigente) setEstado({ tipo: 'datos', datos }); })
            .catch(() => { if (vigente) setEstado({ tipo: 'error' }); });
        return () => { vigente = false; };
    }, [comuna]);

    return estado;
}
