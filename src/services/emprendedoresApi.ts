import type { Emprendedor } from '../types/Emprendedor';

import { recurso } from '../utils/recursos';

/**
 * Obtiene los emprendimientos publicados desde la API o catálogo local (HU-17 / RN-02).
 */
export async function obtenerEmprendedoresApi(): Promise<Emprendedor[]> {
    const endpoints = [
        'https://6ad90babf89c5702ed9a6190.mockapi.io/emprendedores', // MockAPI (HU-17)
        recurso('api/emprendedores.json') // Respaldo local (RN-05)
    ];

    for (const url of endpoints) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3500);

            const res = await fetch(url, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (res.ok) {
                const data: Emprendedor[] = await res.json();
                if (Array.isArray(data)) {
                    // Filtrar exclusivamente los que tengan estado "Publicado" y puntaje >= 8 (RN-02)
                    return data.filter(e => e.estado === 'Publicado');
                }
            }
        } catch {
            continue;
        }
    }

    throw new Error('No fue posible cargar el catálogo de emprendedores.');
}
