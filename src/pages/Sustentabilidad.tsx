import { useIdioma } from '../i18n/IdiomaContext';
import { useTitulo } from '../hooks/useTitulo';
import Imagen from '../components/Imagen';

function Sustentabilidad() {
    const { t } = useIdioma();
    useTitulo(t('meta.sustainabilityTitle'), t('meta.sustainabilityDescription'));

    const item = (clave: string) => (
        <li className="campo-grupo" key={clave}>
            <strong>{t(`sustainability.${clave}Title`)}</strong>
            <span>{t(`sustainability.${clave}Text`)}</span>
        </li>
    );

    return (
        <main>
            <section className="baner" aria-label={t('a11y.banner')}>
                <Imagen camino="assets/imagenes/araucania.webp" alt={t('sustainability.bannerAlt')} className="baner-img" sizes="(min-width: 1360px) 1320px, 100vw" prioridad />
                <div className="contenido-baner">
                    <h2 id="titulo-baner">{t('sustainability.title')}</h2>
                    <p>{t('sustainability.intro')}</p>
                </div>
            </section>

            <section className="tarjeta-formulario" aria-labelledby="titulo-criterios">
                <h3 id="titulo-criterios">{t('sustainability.criteriaTitle')}</h3>
                <p className="campo-grupo">{t('sustainability.criteriaIntro')}</p>
                <ul>{['c1', 'c2', 'c3', 'c4', 'c5', 'c6'].map(item)}</ul>
            </section>

            <section className="tarjeta-formulario" aria-labelledby="titulo-puntaje">
                <h3 id="titulo-puntaje">{t('sustainability.scoreTitle')}</h3>
                <p className="campo-grupo">{t('sustainability.scoreIntro')}</p>
                <ul>{['approved', 'pending', 'rejected'].map(item)}</ul>
                <p className="campo-grupo">{t('sustainability.outro')}</p>
                <a href="#/contacto" className="btn-ciudad">{t('sustainability.contactLink')}</a>
            </section>
        </main>
    );
}

export default Sustentabilidad;
