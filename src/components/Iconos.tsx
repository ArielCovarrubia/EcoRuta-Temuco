export function Icono({ camino, lado }: { camino: string; lado?: number }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={lado} height={lado} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={camino} />
        </svg>
    );
}

export const FACEBOOK =
    'M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z';
export const INSTAGRAM =
    'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.07zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z';
export const X =
    'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z';
export const UBICACION =
    'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z';
export const TELEFONO =
    'M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z';
export const CORREO =
    'M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z';
export const COMPARTIR =
    'M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11A2.99 2.99 0 1 0 15 5c0 .24.04.47.09.7L8.04 9.81a3 3 0 1 0 0 4.38l7.12 4.16c-.05.21-.08.43-.08.65A2.92 2.92 0 1 0 18 16.08z';

export const REDES = [
    { nombre: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61596273801992', icono: FACEBOOK, pie: 'footer.facebook', menu: 'header.facebookLabel' },
    { nombre: 'Instagram', url: 'https://www.instagram.com/ecoruta2026/', icono: INSTAGRAM, pie: 'footer.instagram', menu: 'header.instagramLabel' },
    { nombre: 'X', url: 'https://x.com/EcoRuta2026', icono: X, pie: 'footer.x', menu: 'header.xLabel' }
];

/** Iconos de línea propios (heredan el color del texto). */
const TRAZOS = {
    hoja: 'M20 4C10 4 5 9 5 15c0 1.5.4 2.9 1 4 8 1 14-4 14-15zM5 21c2-6 6-9 10-11',
    correo: 'M3 6h18v12H3zM3 7l9 6 9-6',
    telefono: 'M6 3h3l2 5-2.5 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z',
    galleta: 'M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4-4 4 4 0 0 1-5-5zM8.5 10h.01M9 15h.01M14 14h.01M12.5 11h.01',
    globo: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    reloj: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
    cronometro: 'M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 10v4l2.5 1.500M9 2h6M12 2v4',
    distancia: 'M6 19a2 2 0 1 0 0-.01M18 5a2 2 0 1 0 0-.01M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8',
    montana: 'M3 20l7-13 4 7 2-3 5 9z',
    sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.500M17.5 17.500L19 19M5 19l1.5-1.500M17.5 6.500L19 5',
    info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01',
    gota: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
    viento: 'M3 8h10a2.5 2.5 0 1 0-2.5-2.500M3 12h15a2.5 2.5 0 1 1-2.5 2.500M3 16h7',
    visto: 'M5 12.500l4.5 4.500L19 7.5',
    reiniciar: 'M4 12a8 8 0 1 0 2.5-5.800M4 4v5h5',
    pin: 'M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.500-7 12-7 12zM12 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    foto: 'M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.5 3.5 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',
    destello: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M17 5h4'
};

export type NombreTrazo = keyof typeof TRAZOS;

export function Trazo({ nombre }: { nombre: NombreTrazo }) {
    return (
        <svg className="trazo" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d={TRAZOS[nombre]} />
        </svg>
    );
}
