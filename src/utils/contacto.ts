/** Datos de contacto oficiales de EcoRuta, usados en el menú y en la página de contacto. */
export const CONTACTO = {
    correo: 'EcoRuta@rutas.cl',
    telefono: '+56 9 12345678'
} as const;

export const ENLACE_CORREO = `mailto:${CONTACTO.correo}`;
export const ENLACE_TELEFONO = `tel:${CONTACTO.telefono.replace(/[^\d+]/g, '')}`;
