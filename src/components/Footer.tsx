import { useIdioma } from '../i18n/IdiomaContext';
import { Icono, REDES } from './Iconos';

function Footer() {
    const { t } = useIdioma();

    return (
        <div id="footer-container">
            <footer>
                <div className="contenido">
                    <h3>EcoRuta</h3>
                    <p>La Araucanía, Chile</p>
                </div>
                <div className="redes-sociales">
                    <h3>{t('footer.followUs')}</h3>
                    {REDES.map(red => (
                        <a key={red.nombre} href={red.url} target="_blank" rel="noopener noreferrer" aria-label={t(red.pie)}>
                            <Icono camino={red.icono} lado={24} />
                        </a>
                    ))}
                </div>
            </footer>
        </div>
    );
}

export default Footer;
