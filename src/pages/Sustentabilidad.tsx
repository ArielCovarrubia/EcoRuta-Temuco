import { useIdioma } from '../i18n/IdiomaContext';
import { useTitulo } from '../hooks/useTitulo';
import { Trazo } from '../components/Iconos';
import type { NombreTrazo } from '../components/Iconos';
import PortadaInfo from '../components/PortadaInfo';
// Estilos de las páginas de información: se descargan con la primera página o componente que los usa.
import '../styles/paginas-info.css';

const CRITERIOS: { clave: string; icono: NombreTrazo }[] = [
    { clave: 'c1', icono: 'hoja' },
    { clave: 'c2', icono: 'personas' },
    { clave: 'c3', icono: 'montana' },
    { clave: 'c4', icono: 'vasija' },
    { clave: 'c5', icono: 'escudo' },
    { clave: 'c6', icono: 'pin' }
];

const NIVELES = ['approved', 'pending', 'rejected'] as const;

const PASOS = ['step1', 'step2', 'step3', 'step4'];

function Sustentabilidad() {
    const { t } = useIdioma();
    useTitulo(t('meta.sustainabilityTitle'), t('meta.sustainabilityDescription'));

    return (
        <main className="pagina-info pagina-criterios">
            <PortadaInfo
                imagen="assets/imagenes/araucania.webp"
                alt={t('sustainability.bannerAlt')}
                titulo={t('sustainability.title')}
                texto={t('sustainability.intro')}
            />

            <div className="info-contenido criterios-grilla">
                <section className="tarjeta-info" aria-labelledby="titulo-criterios">
                    <div className="tarjeta-info-cabecera">
                        <h3 id="titulo-criterios">{t('sustainability.criteriaTitle')}</h3>
                        <span className="insignia-info">{t('info.criteriaBadge')}</span>
                    </div>
                    <p className="tarjeta-info-intro">{t('sustainability.criteriaIntro')}</p>
                    <ul className="lista-criterios">
                        {CRITERIOS.map(({ clave, icono }) => (
                            <li key={clave} className="criterio">
                                <div className="criterio-cabecera">
                                    <span className="criterio-icono" aria-hidden="true"><Trazo nombre={icono} /></span>
                                    <span className="criterio-puntos">{t('info.points', { n: 2 })}</span>
                                </div>
                                <h4>{t(`info.${clave}`)}</h4>
                                <p>{t(`info.${clave}Text`)}</p>
                            </li>
                        ))}
                    </ul>
                </section>

                <div className="criterios-lateral">
                    <section className="tarjeta-info" aria-labelledby="titulo-puntaje">
                        <h3 id="titulo-puntaje">{t('sustainability.scoreTitle')}</h3>
                        <p className="tarjeta-info-intro">{t('info.scoreTotal')}</p>
                        <ul className="lista-niveles">
                            {NIVELES.map(nivel => (
                                <li key={nivel} className={`nivel nivel-${nivel}`}>
                                    <span className="nivel-punto" aria-hidden="true" />
                                    <div>
                                        <p className="nivel-titulo">
                                            <strong>{t(`info.${nivel}Range`)}</strong> · {t(`info.${nivel}Label`)}
                                        </p>
                                        <p>{t(`info.${nivel}Text`)}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <p className="tarjeta-info-nota">{t('sustainability.outro')}</p>
                    </section>

                    <section className="tarjeta-cta tarjeta-cta-vertical" aria-labelledby="titulo-cta-criterios">
                        <span className="cta-icono" aria-hidden="true"><Trazo nombre="hoja" /></span>
                        <div>
                            <h3 id="titulo-cta-criterios">{t('info.ctaTitle')}</h3>
                            <p>{t('info.ctaText')}</p>
                        </div>
                        <a href="#/contacto" className="boton-info">{t('sustainability.contactLink')}</a>
                    </section>
                </div>

                <section className="tarjeta-info seccion-sendero" aria-labelledby="titulo-sendero">
                    <h3 id="titulo-sendero">{t('info.pathTitle')}</h3>
                    <p className="tarjeta-info-intro">{t('info.pathSubtitle')}</p>
                    <ol className="linea-sendero">
                        {PASOS.map((paso, i) => (
                            <li key={paso} className="paso-sendero">
                                <span className="paso-numero" aria-hidden="true">{i + 1}</span>
                                <p className="paso-titulo">{t(`info.${paso}`)}</p>
                                <p className="paso-texto">{t(`info.${paso}Text`)}</p>
                            </li>
                        ))}
                    </ol>
                </section>
            </div>
        </main>
    );
}

export default Sustentabilidad;
