import { useEffect, useRef } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import MenuLateral from './MenuLateral';

function Header({ titulo, esInicio }: { titulo: string; esInicio: boolean }) {
    const { t } = useIdioma();
    const cabecera = useRef<HTMLElement>(null);

    useEffect(() => {
        const header = cabecera.current;
        const h1 = header?.querySelector('h1');
        const derecha = header?.querySelector<HTMLElement>('.header-derecha');
        if (!header || !h1 || !derecha) return;

        const revisar = () => header.classList.toggle(
            'header-apilado',
            derecha.offsetTop > h1.offsetTop + h1.offsetHeight / 2
        );
        revisar();
        const observador = new ResizeObserver(revisar);
        observador.observe(header);
        return () => observador.disconnect();
    }, [titulo]);

    return (
        <div id="header-container">
            <header ref={cabecera}>
                <h1 id="page-title">{titulo}</h1>
                <MenuLateral
                    navegacion={!esInicio && (
                        <nav aria-label={t('header.navLabel')}>
                            <a className="link-nav" href="#/">{t('header.home')}</a>
                        </nav>
                    )}
                />
            </header>
        </div>
    );
}

export default Header;
