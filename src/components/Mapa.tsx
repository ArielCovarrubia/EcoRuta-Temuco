import { useEffect, useRef } from 'react';
import { cargarLeaflet } from '../services/leaflet';
import type { MapaLeaflet, MarcadorLeaflet } from '../services/leaflet';

interface MapaProps {
    latitud: number;
    longitud: number;
    titulo: string;
    detalle: string;
    abrirGlobo?: boolean;
}

function contenidoGlobo(titulo: string, detalle: string): HTMLElement {
    const caja = document.createElement('div');
    const fuerte = document.createElement('b');
    fuerte.textContent = titulo;
    caja.append(fuerte, document.createElement('br'), detalle);
    return caja;
}

/** Mapa de OpenStreetMap con gestos que no atrapan el desplazamiento (HU-12). */
function Mapa({ latitud, longitud, titulo, detalle, abrirGlobo = false }: MapaProps) {
    const contenedor = useRef<HTMLDivElement>(null);
    const marcador = useRef<MarcadorLeaflet | null>(null);
    const textos = useRef({ titulo, detalle });
    textos.current = { titulo, detalle };

    useEffect(() => {
        let mapa: MapaLeaflet | null = null;
        let vigente = true;

        cargarLeaflet()
            .then(L => {
                if (!vigente || !contenedor.current) return;
                mapa = L.map(contenedor.current, { gestureHandling: true }).setView([latitud, longitud], 13);
                L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    maxZoom: 19,
                    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'
                }).addTo(mapa);
                const { titulo, detalle } = textos.current;
                marcador.current = L.marker([latitud, longitud]).addTo(mapa)
                    .bindPopup(contenidoGlobo(titulo, detalle));
                if (abrirGlobo) marcador.current.openPopup();
            })
            .catch(error => console.error('No se pudo cargar el mapa:', error));

        return () => {
            vigente = false;
            marcador.current = null;
            mapa?.remove();
        };
    }, [latitud, longitud, abrirGlobo]);

    // Al cambiar de idioma solo se actualiza el texto del marcador.
    useEffect(() => {
        marcador.current?.setPopupContent(contenidoGlobo(titulo, detalle));
    }, [titulo, detalle]);

    return <div ref={contenedor} id="mapa-ruta" className="mapa-contenedor" />;
}

export default Mapa;
