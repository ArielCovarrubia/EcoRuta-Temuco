import { useEffect, useRef, useState } from 'react';
import { cargarLeaflet } from '../services/leaflet';
import type { MapaLeaflet, MarcadorLeaflet } from '../services/leaflet';
import { useIdioma } from '../i18n/IdiomaContext';
// Estilos de las páginas de información: se descargan con la primera página o componente que los usa.
import '../styles/paginas-info.css';

export interface PuntoMapa {
    latitud: number;
    longitud: number;
    titulo: string;
    detalle: string;
    /** Número o letra que se dibuja dentro del marcador. */
    marca: string;
    /** El punto no corresponde a una ubicación confirmada. */
    referencial?: boolean;
    enlace?: { href: string; texto: string };
}

interface MapaProps {
    puntos: PuntoMapa[];
    /** Dibuja una línea entre los puntos. */
    linea?: boolean;
    /** Vista previa: no se mueve ni recibe foco, para no estorbar al deslizar o tocar. */
    fijo?: boolean;
    /** Punto a destacar; null muestra todos. Con "acercar" el mapa se centra en él. */
    seleccion?: { indice: number; acercar: boolean } | null;
    /** Avisa cuando se toca un punto del mapa. */
    alSeleccionar?: (indice: number) => void;
    /** Contorno de una zona (lista de [latitud, longitud]) que se destaca y encuadra. */
    contorno?: [number, number][];
    /** "numero": círculo con la marca (por defecto). "pin": alfiler en forma de gota. */
    forma?: 'numero' | 'pin';
    /** Recorrido real ([latitud, longitud]). Si existe, reemplaza la línea recta entre los puntos. */
    trazado?: [number, number][];
}

/** Alfiler en forma de gota con un punto blanco al centro. */
const PIN = '<svg viewBox="0 0 28 38" width="28" height="38" aria-hidden="true" focusable="false">'
    + '<path d="M14 1C7 1 1.5 6.5 1.5 13.4 1.5 23 14 37 14 37s12.5-14 12.5-23.6C26.5 6.5 21 1 14 1z"/>'
    + '<circle cx="14" cy="13.5" r="4.6"/></svg>';

function contenidoGlobo({ titulo, detalle, enlace }: PuntoMapa): HTMLElement {
    const caja = document.createElement('div');
    const fuerte = document.createElement('b');
    fuerte.textContent = titulo;
    caja.append(fuerte, document.createElement('br'), detalle);
    if (enlace) {
        const a = document.createElement('a');
        a.href = enlace.href;
        a.textContent = enlace.texto;
        caja.append(document.createElement('br'), a);
    }
    return caja;
}

const posicion = (p: PuntoMapa): [number, number] => [p.latitud, p.longitud];

function encuadrar(mapa: MapaLeaflet, puntos: PuntoMapa[], contorno?: [number, number][], trazado?: [number, number][]) {
    if (contorno?.length) mapa.fitBounds(contorno, { padding: [12, 12], maxZoom: 12 });
    else if (trazado && trazado.length > 1) mapa.fitBounds([...trazado, ...puntos.map(posicion)], { padding: [40, 40], maxZoom: 16 });
    else if (puntos.length > 1) mapa.fitBounds(puntos.map(posicion), { padding: [40, 40], maxZoom: 15 });
    else mapa.setView(posicion(puntos[0]), 14);
}

/** Mapa de OpenStreetMap: se arrastra con el mouse o con dos dedos, sin atrapar el desplazamiento (HU-12). */
function Mapa({ puntos, linea = false, fijo = false, seleccion = null, alSeleccionar, contorno, forma = 'numero', trazado }: MapaProps) {
    const { t } = useIdioma();
    const contenedor = useRef<HTMLDivElement>(null);
    const instancia = useRef<MapaLeaflet | null>(null);
    const marcadores = useRef<MarcadorLeaflet[]>([]);
    const [listo, setListo] = useState(0);
    const [fallo, setFallo] = useState(false);
    const [visible, setVisible] = useState(false);
    // El mapa solo se vuelve a crear si cambia el contenido de los puntos.
    const clave = JSON.stringify(puntos);
    const claveContorno = JSON.stringify(contorno ?? []);
    const claveTrazado = JSON.stringify(trazado ?? []);
    // En una referencia: cambiar la función no obliga a crear el mapa otra vez.
    const avisar = useRef(alSeleccionar);
    avisar.current = alSeleccionar;
    // Aviso de "Ctrl + rueda para acercar", en el idioma actual sin recrear el mapa.
    const esMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
    const textoAviso = useRef('');
    textoAviso.current = t(esMac ? 'map.wheelHintMac' : 'map.wheelHint');
    const textoTactil = useRef('');
    textoTactil.current = t('map.touchHint');

    // Leaflet y las imágenes del mapa se descargan recién cuando el mapa aparece en pantalla.
    useEffect(() => {
        const elemento = contenedor.current;
        if (!elemento) return;
        if (!('IntersectionObserver' in window)) {
            setVisible(true);
            return;
        }
        const observador = new IntersectionObserver(entradas => {
            if (entradas.some(e => e.isIntersecting)) {
                setVisible(true);
                observador.disconnect();
            }
        });
        observador.observe(elemento);
        return () => observador.disconnect();
    }, []);

    useEffect(() => {
        const lista: PuntoMapa[] = JSON.parse(clave);
        const zona: [number, number][] = JSON.parse(claveContorno);
        const recorrido: [number, number][] = JSON.parse(claveTrazado);
        if (!visible || lista.length === 0) return;
        let vigente = true;
        let ajuste: number | undefined;
        let quitarActivador = () => {};

        cargarLeaflet()
            .then(L => {
                if (!vigente || !contenedor.current) return;
                const elemento = contenedor.current;
                // Escritorio (mouse): el mapa se arrastra siempre y la rueda sigue bajando la página;
                // Ctrl/⌘ + rueda hace zoom. Pantalla táctil: un dedo baja la página y dos dedos
                // mueven y acercan el mapa, para no atrapar el desplazamiento (HU-12, BUG-10, WCAG 2.1.2).
                const conMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
                const mapa = L.map(elemento, fijo
                    ? {
                        dragging: false, touchZoom: false, scrollWheelZoom: false,
                        doubleClickZoom: false, boxZoom: false, keyboard: false, zoomControl: false
                    }
                    // Con un contorno, el zoom fraccionario deja que la zona llene el recuadro.
                    : { dragging: true, touchZoom: true, scrollWheelZoom: false, zoomSnap: zona.length ? 0.25 : 1 });
                instancia.current = mapa;
                if (!fijo) {
                    const aviso = document.createElement('div');
                    aviso.className = 'aviso-gesto-mapa';
                    aviso.setAttribute('aria-hidden', 'true');
                    elemento.appendChild(aviso);
                    let espera: number | undefined;
                    const mostrarAviso = () => {
                        aviso.textContent = conMouse ? textoAviso.current : textoTactil.current;
                        aviso.classList.add('visible');
                        window.clearTimeout(espera);
                        espera = window.setTimeout(() => aviso.classList.remove('visible'), 1400);
                    };
                    const ocultarAviso = () => {
                        window.clearTimeout(espera);
                        aviso.classList.remove('visible');
                    };

                    if (conMouse) {
                        const rueda = (evento: WheelEvent) => {
                            if (evento.ctrlKey || evento.metaKey) {
                                evento.preventDefault();
                                if (evento.deltaY < 0) mapa.zoomIn(); else mapa.zoomOut();
                                return;
                            }
                            mostrarAviso();
                        };
                        elemento.addEventListener('wheel', rueda, { passive: false });
                        quitarActivador = () => {
                            window.clearTimeout(espera);
                            elemento.removeEventListener('wheel', rueda);
                            aviso.remove();
                        };
                    } else {
                        // Con un dedo, Leaflet no recibe el toque (se detiene en la fase de captura) y el
                        // navegador baja la página. Con dos dedos, el toque llega al gesto de pellizcar de
                        // Leaflet, que mueve y acerca el mapa. Los clics en marcadores y botones siguen igual.
                        elemento.classList.add('mapa-tactil');
                        let arrastraConUnDedo = false;
                        const inicio = (evento: TouchEvent) => {
                            arrastraConUnDedo = false;
                            if (evento.touches.length === 1) evento.stopPropagation();
                            else ocultarAviso();
                        };
                        const mover = (evento: TouchEvent) => {
                            if (evento.touches.length !== 1) return;
                            evento.stopPropagation();
                            if (!arrastraConUnDedo) {
                                arrastraConUnDedo = true;
                                mostrarAviso();
                            }
                        };
                        elemento.addEventListener('touchstart', inicio, { capture: true, passive: true });
                        elemento.addEventListener('touchmove', mover, { capture: true, passive: true });
                        quitarActivador = () => {
                            window.clearTimeout(espera);
                            elemento.removeEventListener('touchstart', inicio, { capture: true });
                            elemento.removeEventListener('touchmove', mover, { capture: true });
                            aviso.remove();
                        };
                    }
                }
                encuadrar(mapa, lista, zona, recorrido);
                L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    maxZoom: 19,
                    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'
                }).addTo(mapa);
                if (zona.length) {
                    L.polygon(zona, {
                        color: '#1b4332', weight: 3, fillColor: '#2e7d32', fillOpacity: 0.08, interactive: false
                    }).addTo(mapa);
                }
                if (recorrido.length > 1) {
                    // La línea siempre empieza en el marcador A y termina en el B, a cualquier zoom,
                    // aunque el trazado venga de un GPX o de OSRM con los extremos ligeramente corridos.
                    const unido = lista.length > 1
                        ? [posicion(lista[0]), ...recorrido, posicion(lista[lista.length - 1])]
                        : recorrido;
                    // Recorrido real: línea continua con borde blanco para que se lea sobre cualquier fondo.
                    L.polyline(unido, { color: '#ffffff', weight: 7, opacity: 0.9, interactive: false }).addTo(mapa);
                    L.polyline(unido, { color: '#1b5e20', weight: 4, interactive: false }).addTo(mapa);
                } else if (linea && lista.length > 1) {
                    L.polyline(lista.map(posicion), { color: '#2e7d32', weight: 3, dashArray: '6 8' }).addTo(mapa);
                }
                marcadores.current = lista.map((p, i) => {
                    const marcador = L.marker(posicion(p), {
                        interactive: !fijo,
                        keyboard: !fijo,
                        icon: forma === 'pin'
                            ? L.divIcon({
                                className: `marcador-pin${p.referencial ? ' referencial' : ''}`,
                                html: PIN,
                                iconSize: [28, 38],
                                iconAnchor: [14, 37],
                                popupAnchor: [0, -34]
                            })
                            : L.divIcon({
                                className: `marcador-ruta${p.referencial ? ' referencial' : ''}${p.marca === 'B' ? ' fin' : ''}`,
                                html: p.marca,
                                iconSize: [30, 30],
                                iconAnchor: [15, 15],
                                popupAnchor: [0, -16]
                            }),
                        title: p.titulo,
                        alt: p.titulo
                    }).addTo(mapa);
                    if (fijo) return marcador;
                    return marcador.bindPopup(contenidoGlobo(p)).on('click', () => avisar.current?.(i));
                });
                setListo(n => n + 1);
                // Dentro de una ventana el tamaño final se conoce un instante después.
                ajuste = window.setTimeout(() => { mapa.invalidateSize(); encuadrar(mapa, lista, zona, recorrido); }, 250);
            })
            .catch(error => {
                console.error('No se pudo cargar el mapa:', error);
                if (vigente) setFallo(true);
            });

        return () => {
            vigente = false;
            window.clearTimeout(ajuste);
            quitarActivador();
            marcadores.current = [];
            instancia.current?.remove();
            instancia.current = null;
        };
    }, [clave, claveContorno, claveTrazado, linea, fijo, visible, forma]);

    useEffect(() => {
        const mapa = instancia.current;
        if (!mapa) return;
        const lista: PuntoMapa[] = JSON.parse(clave);
        const zona: [number, number][] = JSON.parse(claveContorno);
        const recorrido: [number, number][] = JSON.parse(claveTrazado);
        const punto = seleccion ? lista[seleccion.indice] : undefined;
        marcadores.current.forEach((m, i) => m.getElement()?.classList.toggle('activo', i === seleccion?.indice));
        if (!punto) {
            marcadores.current.forEach(m => m.closePopup());
            encuadrar(mapa, lista, zona, recorrido);
            return;
        }
        // Si se tocó el propio punto, el mapa no se mueve.
        if (!seleccion!.acercar) return;
        mapa.setView(posicion(punto), 15);
        marcadores.current[seleccion!.indice]?.openPopup();
    }, [seleccion, listo, clave, claveContorno, claveTrazado]);

    if (fallo) return <p className="mapa-aviso" role="status">{t('extra.mapError')}</p>;
    return <div ref={contenedor} className="mapa-contenedor" />;
}

export default Mapa;
