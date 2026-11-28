import { useFavoritos } from '../context/FavoritosContext';
import { useIdioma } from '../i18n/IdiomaContext';

interface Props {
    id: number;
    className?: string;
    idElemento?: string;
}

function BotonFavorito({ id, className = '', idElemento }: Props) {
    const { favoritos, alternar } = useFavoritos();
    const { t } = useIdioma();
    const activo = favoritos.includes(id);

    return (
        <button
            type="button"
            id={idElemento}
            className={`btn-favorito ${className} ${activo ? 'activo' : ''}`}
            aria-pressed={activo}
            aria-label={t(activo ? 'a11y.removeFavorite' : 'a11y.addFavorite')}
            onClick={e => { e.stopPropagation(); alternar(id); }}
        >
            {activo ? '♥' : '♡'}
        </button>
    );
}

export default BotonFavorito;
