/** Dirección de un archivo de /public, válida en local y bajo /EcoRuta-Temuco/. */
export function recurso(camino: string): string {
    return `${import.meta.env.BASE_URL}${camino.replace(/^(\.\.\/|\.\/|\/)+/, '')}`;
}
