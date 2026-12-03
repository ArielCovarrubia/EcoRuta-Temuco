import { useEffect, useState } from 'react';
import { useTitulo } from '../hooks/useTitulo';
import { calcularPuntaje } from '../utils/puntaje';
import '../styles/puntaje.css';

const CRITERIOS = [
    'Impacto ambiental',
    'Aporte local',
    'Relación con la naturaleza',
    'Cultura y patrimonio',
    'Prácticas responsables',
    'Pertinencia territorial'
];

/** Herramienta interna (no enlazada desde el sitio): #/herramientas/puntaje */
function Puntaje() {
    const [valores, setValores] = useState<number[]>(CRITERIOS.map(() => 0));
    const [resultado, setResultado] = useState<ReturnType<typeof calcularPuntaje> | null>(null);

    useTitulo('Calculadora interna de sustentabilidad | EcoRuta');

    useEffect(() => {
        const meta = document.createElement('meta');
        meta.name = 'robots';
        meta.content = 'noindex, nofollow';
        document.head.appendChild(meta);
        return () => meta.remove();
    }, []);

    const clase = resultado?.estado === 'pendiente de revisión' ? 'pendiente' : resultado?.estado;

    return (
        <main className="calculadora">
            <h1>Calculadora de sustentabilidad</h1>
            <p>Herramienta interna para evaluar un emprendimiento antes de decidir su publicación. Asigna de 0 a 2 puntos por criterio.</p>
            <h2 className="sr-only">Criterios de evaluación</h2>
            <form onSubmit={e => { e.preventDefault(); setResultado(calcularPuntaje(valores)); }}>
                {CRITERIOS.map((criterio, i) => (
                    <fieldset key={criterio}>
                        <label htmlFor={`criterio-${i}`}>{criterio}</label>
                        <select
                            id={`criterio-${i}`}
                            value={valores[i]}
                            onChange={e => setValores(valores.map((v, j) => (j === i ? Number(e.target.value) : v)))}
                        >
                            <option value={0}>0 — No cumple</option>
                            <option value={1}>1 — Cumple parcialmente</option>
                            <option value={2}>2 — Cumple</option>
                        </select>
                    </fieldset>
                ))}
                <button type="submit">Calcular</button>
            </form>
            <div className={`resultado ${clase ? `estado-${clase}` : ''}`} aria-live="polite" role="status">
                {resultado && `Puntaje: ${resultado.total}/12. Estado: ${resultado.estado}.`}
            </div>
        </main>
    );
}

export default Puntaje;
