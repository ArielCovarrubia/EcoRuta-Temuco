import { recurso } from '../utils/recursos';
// Ancho de cada foto optimizada de public/assets/imagenes. Todas tienen copia de 400 px
// en /400 (para celulares) y las de más de 750 px, además, copia de 750 px en /750.
import anchos from '../utils/imagenes.json';

interface ImagenProps {
    camino: string;
    alt: string;
    /** Ancho que ocupa en pantalla, para que el navegador elija la versión adecuada. */
    sizes: string;
    /** Imagen principal visible al abrir la página: se descarga antes que el resto. */
    prioridad?: boolean;
    className?: string;
    id?: string;
}

function Imagen({ camino, alt, sizes, prioridad = false, className, id }: ImagenProps) {
    const nombre = camino.slice(camino.lastIndexOf('/') + 1);
    const ancho = (anchos as Record<string, number | undefined>)[nombre];
    const src = recurso(camino);
    // Una foto sin versiones (por ejemplo, una nueva enviada por la API) se muestra tal cual.
    const copia = (lado: number) => `${recurso(camino.replace(nombre, `${lado}/${nombre}`))} ${lado}w`;
    const srcSet = ancho
        ? [copia(400), ancho > 750 ? copia(750) : '', `${src} ${ancho}w`].filter(Boolean).join(', ')
        : undefined;

    return (
        <img
            id={id}
            className={className}
            alt={alt}
            sizes={srcSet ? sizes : undefined}
            srcSet={srcSet}
            src={src}
            loading={prioridad ? 'eager' : 'lazy'}
            fetchPriority={prioridad ? 'high' : 'auto'}
            decoding="async"
        />
    );
}

export default Imagen;
