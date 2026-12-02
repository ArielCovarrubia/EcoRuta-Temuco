// Leaflet se carga desde unpkg solo en las páginas que muestran un mapa.
export interface MapaLeaflet {
    setView(centro: [number, number], zoom: number): MapaLeaflet;
    fitBounds(puntos: [number, number][], opciones: { padding: [number, number]; maxZoom: number }): MapaLeaflet;
    invalidateSize(): void;
    remove(): void;
    dragging: { enable(): void; enabled(): boolean };
}
export interface MarcadorLeaflet {
    addTo(mapa: MapaLeaflet): MarcadorLeaflet;
    bindPopup(contenido: HTMLElement): MarcadorLeaflet;
    openPopup(): MarcadorLeaflet;
    closePopup(): MarcadorLeaflet;
    on(evento: 'click', accion: () => void): MarcadorLeaflet;
    getElement(): HTMLElement | undefined;
}
export interface IconoLeaflet { readonly __icono?: never }
export interface Leaflet {
    map(elemento: HTMLElement, opciones: {
        gestureHandling: boolean; dragging?: boolean; touchZoom?: boolean; scrollWheelZoom?: boolean;
        doubleClickZoom?: boolean; boxZoom?: boolean; keyboard?: boolean; zoomControl?: boolean;
        zoomSnap?: number;
    }): MapaLeaflet;
    tileLayer(url: string, opciones: { maxZoom: number; attribution: string }): { addTo(mapa: MapaLeaflet): void };
    marker(posicion: [number, number], opciones?: { icon?: IconoLeaflet; title?: string; alt?: string; interactive?: boolean; keyboard?: boolean }): MarcadorLeaflet;
    divIcon(opciones: { className: string; html: string; iconSize: [number, number]; iconAnchor: [number, number]; popupAnchor: [number, number] }): IconoLeaflet;
    polyline(puntos: [number, number][], opciones: { color: string; weight: number; dashArray?: string; opacity?: number; interactive?: boolean }): { addTo(mapa: MapaLeaflet): void };
    polygon(puntos: [number, number][], opciones: {
        color: string; weight: number; fillColor: string; fillOpacity: number; interactive: boolean;
    }): { addTo(mapa: MapaLeaflet): void };
}

const LEAFLET = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet';
const GESTOS = 'https://unpkg.com/leaflet-gesture-handling@1.2.2/dist/leaflet-gesture-handling.min';

function estilo(href: string): void {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    // Antes de los estilos propios, para que estos tengan prioridad.
    document.head.prepend(link);
}

function script(src: string): Promise<void> {
    return new Promise((resolver, rechazar) => {
        const elemento = document.createElement('script');
        elemento.src = src;
        elemento.onload = () => resolver();
        elemento.onerror = () => {
            elemento.remove();
            rechazar(new Error(`No se pudo cargar ${src}`));
        };
        document.head.appendChild(elemento);
    });
}

let promesa: Promise<Leaflet> | null = null;

export function cargarLeaflet(): Promise<Leaflet> {
    promesa ??= (async () => {
        estilo(`${LEAFLET}.css`);
        estilo(`${GESTOS}.css`);
        await script(`${LEAFLET}.js`);
        await script(`${GESTOS}.js`);
        return (window as unknown as { L: Leaflet }).L;
    })().catch(error => {
        promesa = null;
        throw error;
    });
    return promesa;
}
