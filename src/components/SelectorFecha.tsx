import { useState } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import { desdeIso, fechaLarga, formatearFecha, hoyLocal, localeDe } from '../utils/fechas';

interface Props {
    valor: string;
    minima: string;
    /** Días de la semana con salida (0 = domingo). */
    dias: number[];
    alElegir: (fecha: string) => void;
}

const primerDiaDelMes = (fecha: Date, desplazamiento = 0) =>
    new Date(fecha.getFullYear(), fecha.getMonth() + desplazamiento, 1);

/** Primera fecha con salida desde la mínima, para abrir el calendario en ese mes. */
function primeraDisponible(minima: string, dias: number[]): Date {
    const fecha = desdeIso(minima);
    for (let i = 0; i < 7 && !dias.includes(fecha.getDay()); i++) fecha.setDate(fecha.getDate() + 1);
    return fecha;
}

/** Calendario mensual: solo se pueden elegir los días en que la ruta tiene salida. */
function SelectorFecha({ valor, minima, dias, alElegir }: Props) {
    const { idioma, t } = useIdioma();
    const locale = localeDe(idioma);
    const [mes, setMes] = useState(() => primerDiaDelMes(valor ? desdeIso(valor) : primeraDisponible(minima, dias)));

    const primerMes = primerDiaDelMes(desdeIso(minima));
    const ultimoMes = primerDiaDelMes(primerMes, 11);
    const huecos = (mes.getDay() + 6) % 7; // la semana empieza el lunes
    const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    // 1 de enero de 2024 fue lunes.
    const semana = Array.from({ length: 7 }, (_, i) => formatearFecha(new Date(2024, 0, 1 + i), locale, { weekday: 'short' }));

    return (
        <div className="calendario">
            <div className="calendario-barra">
                <button type="button" aria-label={t('extra.prevMonth')} disabled={mes <= primerMes} onClick={() => setMes(primerDiaDelMes(mes, -1))}>‹</button>
                <strong aria-live="polite">{formatearFecha(mes, locale, { month: 'long', year: 'numeric' })}</strong>
                <button type="button" aria-label={t('extra.nextMonth')} disabled={mes >= ultimoMes} onClick={() => setMes(primerDiaDelMes(mes, 1))}>›</button>
            </div>
            <div className="calendario-rejilla">
                {semana.map(nombre => <span key={nombre} className="calendario-semana" aria-hidden="true">{nombre}</span>)}
                {Array.from({ length: huecos }, (_, i) => <span key={`hueco-${i}`} />)}
                {Array.from({ length: total }, (_, i) => {
                    const fecha = new Date(mes.getFullYear(), mes.getMonth(), i + 1);
                    const iso = hoyLocal(fecha);
                    return (
                        <button
                            key={iso}
                            type="button"
                            className="calendario-dia"
                            data-fecha={iso}
                            disabled={iso < minima || !dias.includes(fecha.getDay())}
                            aria-pressed={iso === valor}
                            aria-label={fechaLarga(iso, idioma)}
                            onClick={() => alElegir(iso)}
                        >
                            {i + 1}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export default SelectorFecha;
