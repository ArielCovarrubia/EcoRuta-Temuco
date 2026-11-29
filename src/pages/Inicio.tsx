import { useIdioma } from '../i18n/IdiomaContext';
import { useTitulo } from '../hooks/useTitulo';
import { COMUNAS } from '../utils/comunas';
import Imagen from '../components/Imagen';

function Inicio() {
    const { t } = useIdioma();
    useTitulo(t('meta.indexTitle'), t('meta.indexDescription'));

    return (
        <main>
            <section className="seleccion-ciudad" aria-labelledby="titulo-ciudades">
                <div className="portada-cabecera">
                    <p className="etiqueta-portada">{t('home.subtitle')}</p>
                    <h2 id="titulo-ciudades">{t('home.title')}</h2>
                    <p className="intro-portada">{t('home.description')}</p>
                </div>
                <div className="grilla-ciudades">
                    {COMUNAS.map(({ clave, nombre }, i) => (
                        <article className="carta-ciudad" key={clave}>
                            <Imagen camino={`assets/imagenes/${clave}.webp`} alt={t(`home.${clave}Alt`)} className="ciudad-img" sizes="(min-width: 768px) 33vw, 100vw" prioridad={i === 0} />
                            <h3>{nombre}</h3>
                            <p>{t(`home.${clave}Description`)}</p>
                            <a href={`#/${clave}`} className="btn-ciudad">{t(`home.${clave}`)}</a>
                        </article>
                    ))}
                </div>
            </section>
        </main>
    );
}

export default Inicio;
