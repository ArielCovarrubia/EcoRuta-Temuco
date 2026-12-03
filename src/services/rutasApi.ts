import type { Ruta, FiltrosRuta, Inscripcion } from '../types/ruta.ts';
import { filtrarRutas } from '../utils/rutas.ts';

// URL base de la API: variable de entorno Vite o ruta relativa
const API_BASE_URL: string = ((import.meta.env ? import.meta.env.VITE_API_URL : '') || '')
    .replace(/\/+$/, '');

/**
 * Validador estricto de tipos para asegurar que la respuesta cumpla el contrato Ruta (HU-23).
 */
export function esRutaValida(obj: any): obj is Ruta {
    if (!obj || typeof obj !== 'object') return false;

    const tieneCamposBasicos =
        typeof obj.id === 'number' &&
        typeof obj.nombre === 'string' &&
        typeof obj.comuna === 'string' &&
        typeof obj.imagen === 'string' &&
        (typeof obj.descripcionBreve === 'string' || typeof obj.descripcion === 'string') &&
        typeof obj.dificultad === 'string' &&
        typeof obj.tipoActividad === 'string';

    return Boolean(tieneCamposBasicos);
}

/** Lista de textos no vacíos (advertencias, equipamiento); cualquier otra cosa se descarta. */
export function listaDeTextos(raw: unknown): string[] {
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string' && x.trim() !== '') : [];
}

/**
 * Valida el recorrido oficial de una ruta: al menos dos puntos [latitud, longitud]
 * con números válidos. Si algún punto viene mal formado, se descarta el trazado completo
 * (el mapa usa entonces el recorrido calculado o la línea recta).
 */
export function normalizarTrazado(raw: unknown): [number, number][] | undefined {
    if (!Array.isArray(raw) || raw.length < 2) return undefined;
    const puntos: [number, number][] = [];
    for (const punto of raw) {
        if (!Array.isArray(punto) || punto.length !== 2) return undefined;
        const [latitud, longitud] = punto;
        if (typeof latitud !== 'number' || typeof longitud !== 'number') return undefined;
        if (!Number.isFinite(latitud) || !Number.isFinite(longitud)) return undefined;
        if (Math.abs(latitud) > 90 || Math.abs(longitud) > 180) return undefined;
        puntos.push([latitud, longitud]);
    }
    return puntos;
}

/**
 * Normaliza una ruta asegurando campos compatibles hacia atrás.
 */
export function normalizarRuta(raw: any): Ruta {
    return {
        id: raw.id,
        nombre: raw.nombre,
        comuna: raw.comuna,
        imagen: raw.imagen,
        altImagen: raw.altImagen || `Imagen representativa de ${raw.nombre}`,
        descripcionBreve: raw.descripcionBreve || raw.descripcion || '',
        descripcionCompleta: raw.descripcionCompleta || raw.descripcion || raw.descripcionBreve || '',
        descripcion: raw.descripcion || raw.descripcionBreve || '',
        dificultad: raw.dificultad,
        tipoActividad: raw.tipoActividad,
        distanciaKm: typeof raw.distanciaKm === 'number' ? raw.distanciaKm : 0,
        horasSenderismo: typeof raw.horasSenderismo === 'number' ? raw.horasSenderismo : 0,
        fechaInicio: raw.fechaInicio || '',
        horaInicio: raw.horaInicio || '',
        horario: raw.horario,
        dias: Array.isArray(raw.dias) ? raw.dias : undefined,
        horarios: Array.isArray(raw.horarios) ? raw.horarios : undefined,
        duracion: raw.duracion,
        destacado: raw.destacado,
        comoLlegar: raw.comoLlegar,
        ubicacionAproximada: raw.ubicacionAproximada === true,
        ubicacionInicio: raw.ubicacionInicio || { nombre: raw.comuna, latitud: 0, longitud: 0 },
        ubicacionFin: raw.ubicacionFin || raw.ubicacionInicio || { nombre: raw.comuna, latitud: 0, longitud: 0 },
        trazado: normalizarTrazado(raw.trazado),
        trazadoOrigen: raw.trazadoOrigen === 'calculado' || raw.trazadoOrigen === 'aproximado' ? raw.trazadoOrigen : undefined,
        advertencias: listaDeTextos(raw.advertencias),
        equipamiento: listaDeTextos(raw.equipamiento),
        equipoEspecial: raw.equipoEspecial === true,
        creditoImagen: typeof raw.creditoImagen === 'string' ? raw.creditoImagen : undefined,
        fuenteImagen: typeof raw.fuenteImagen === 'string' && /^https:\/\//.test(raw.fuenteImagen) ? raw.fuenteImagen : undefined,
        atractivos: Array.isArray(raw.atractivos) ? raw.atractivos : [],
        estado: raw.estado || 'Publicado',
        puntajeSustentable: typeof raw.puntajeSustentable === 'number' ? raw.puntajeSustentable : 10,
        urlDetalle: raw.urlDetalle
    };
}

/**
 * Interfaz que describe la respuesta de rutas indicando la fuente de los datos (HU-23 / RN-05).
 */
export interface ResultadoRutas {
    rutas: Ruta[];
    origen: 'api' | 'respaldo';
}

/** Solo rutas válidas y en estado Publicado (RN-02 / HU-23). */
function publicadas(lista: unknown[]): Ruta[] {
    return lista.filter(esRutaValida).map(normalizarRuta).filter(r => r.estado === 'Publicado');
}

/**
 * Respaldo (RN-05): es el mismo catálogo que publica la API, así nunca se desalinean.
 * Va en un archivo aparte que se descarga solo cuando se necesita.
 */
export async function rutasDeRespaldo(): Promise<Ruta[]> {
    const { default: lista } = await import('../../api/data/rutas.json');
    return publicadas(lista as unknown[]);
}

/** Pedido de rutas que react.html hace antes de que cargue la aplicación (ver vite.config.ts). */
function tomarPedidoAdelantado(): Promise<unknown> | undefined {
    const global = globalThis as { __rutasApi?: Promise<unknown> };
    const pedido = global.__rutasApi;
    global.__rutasApi = undefined;
    return pedido;
}

/** La respuesta de la API, o null si falla o no llega a tiempo. */
async function pedirRutas(consulta: string, tiempoEsperaMs: number): Promise<unknown> {
    // La primera consulta sin filtros aprovecha el pedido que ya hizo react.html.
    const adelantado = consulta ? undefined : tomarPedidoAdelantado();
    if (adelantado) {
        let espera: ReturnType<typeof setTimeout> | undefined;
        const limite = new Promise<null>(fin => { espera = setTimeout(() => fin(null), tiempoEsperaMs); });
        try {
            return await Promise.race([adelantado, limite]);
        } finally {
            clearTimeout(espera);
        }
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), tiempoEsperaMs);
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/v1/rutas${consulta ? `?${consulta}` : ''}`,
            { signal: controller.signal }
        );
        return response.ok ? await response.json() : null;
    } catch {
        return null;
    } finally {
        clearTimeout(timeoutId);
    }
}

/**
 * Obtiene la lista de rutas desde la API propia o desde el respaldo JSON estático (RN-05).
 */
export async function obtenerRutasApi(
    filtros?: FiltrosRuta,
    tiempoEsperaMs = 4000
): Promise<ResultadoRutas> {
    const params = new URLSearchParams();
    if (filtros?.comuna) params.append('comuna', filtros.comuna);
    if (filtros?.dificultad) params.append('dificultad', filtros.dificultad);
    if (filtros?.tipoActividad) params.append('tipoActividad', filtros.tipoActividad);
    if (filtros?.horasMax !== undefined) params.append('horasMax', String(filtros.horasMax));
    const consulta = params.toString();

    let lista: Ruta[] | null = null;
    let origen: ResultadoRutas['origen'] = 'respaldo';

    const data = await pedirRutas(consulta, tiempoEsperaMs);
    if (Array.isArray(data)) {
        lista = publicadas(data);
        origen = 'api';
    } else {
        console.warn('No se pudo conectar con la API. Se utilizará el respaldo local.');
    }

    // Sin respuesta de la API se usa el respaldo local.
    const soloPublicadas = lista ?? await rutasDeRespaldo();

    // Aplicar filtros en el cliente para garantizar coherencia en modo Jamstack
    return {
        rutas: filtros ? filtrarRutas(soloPublicadas, filtros) : soloPublicadas,
        origen
    };
}

/**
 * Envía una inscripción a la API propia mediante POST /api/v1/inscripciones (RN-08).
 */
export async function enviarInscripcionApi(
    inscripcion: Inscripcion
): Promise<{ id: number; mensaje: string; fechaRegistro: string }> {
    let response: Response;
    try {
        response = await fetch(`${API_BASE_URL}/api/v1/inscripciones`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(inscripcion)
        });
    } catch {
        throw new Error('La API de inscripciones no está disponible actualmente. Inténtalo más tarde.');
    }

    if (response.ok) return await response.json();

    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Error ${response.status} al procesar la inscripción`);
}
