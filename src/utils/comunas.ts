export interface InfoComuna {
    clave: 'temuco' | 'pucon' | 'villarrica';
    nombre: 'Temuco' | 'Pucón' | 'Villarrica';
    latitud: number;
    longitud: number;
}

export const COMUNAS: InfoComuna[] = [
    { clave: 'temuco', nombre: 'Temuco', latitud: -38.7397, longitud: -72.5901 },
    { clave: 'pucon', nombre: 'Pucón', latitud: -39.2821, longitud: -71.9754 },
    { clave: 'villarrica', nombre: 'Villarrica', latitud: -39.2858, longitud: -72.2272 }
];
