import { useIdioma } from '../i18n/IdiomaContext';
import { useTitulo } from '../hooks/useTitulo';

function NoEncontrada({ mensaje }: { mensaje: string }) {
    const { t } = useIdioma();
    useTitulo(`${t('extra.notFoundTitle')} | EcoRuta`);

    return (
        <main>
            <section className="detalle-ruta">
                <h2>{t('extra.notFoundTitle')}</h2>
                <p>{t(mensaje)}</p>
                <a href="#/" className="btn-ciudad">{t('extra.goHome')}</a>
            </section>
        </main>
    );
}

export default NoEncontrada;
