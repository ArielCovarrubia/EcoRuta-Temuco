import type { Ruta } from '../types/ruta';
import type { EstadoClima } from '../hooks/useClima';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta } from '../i18n/rutas';
import { recurso } from '../utils/recursos';
import BotonFavorito from './BotonFavorito';
import InfoClima from './InfoClima';

interface TarjetaRutaProps {
    ruta: Ruta;
    clima: EstadoClima;
    alAbrir: (ruta: Ruta) => void;
}

function TarjetaRuta({ ruta, clima, alAbrir }: TarjetaRutaProps) {
    const { idioma } = useIdioma();
    const texto = textosRuta(ruta, idioma);

    return (
        <article
            className="carta"
            tabIndex={0}
            role="button"
            aria-haspopup="dialog"
            onClick={() => alAbrir(ruta)}
            onKeyDown={e => {
                if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) {
                    e.preventDefault();
                    alAbrir(ruta);
                }
            }}
        >
            <BotonFavorito id={ruta.id} />
            <img className="ruta-img" src={recurso(ruta.imagen)} alt={texto.alt} loading="lazy" />
            <h3>{texto.nombre}</h3>
            <p>{texto.breve}</p>
            <InfoClima clima={clima} />
        </article>
    );
}

export default TarjetaRuta;
