import Imagen from './Imagen';
// Estilos de las páginas de información: se descargan con la primera página o componente que los usa.
import '../styles/paginas-info.css';

interface PortadaInfoProps {
    imagen: string;
    alt: string;
    titulo: string;
    texto: string;
}

/** Portada de las páginas informativas, con el mismo estilo que la portada de cada ciudad. */
function PortadaInfo({ imagen, alt, titulo, texto }: PortadaInfoProps) {
    return (
        <section className="portada-info" aria-labelledby="titulo-baner">
            <Imagen camino={imagen} alt={alt} className="portada-info-img" sizes="100vw" prioridad />
            <div className="portada-info-texto">
                <h2 id="titulo-baner">{titulo}</h2>
                <p>{texto}</p>
            </div>
        </section>
    );
}

export default PortadaInfo;
