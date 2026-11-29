const NUBE = 'M7 19a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17 10.5 4.25 4.25 0 0 1 16.75 19z';

type Cielo = 'sol' | 'parcial' | 'nube' | 'niebla' | 'lluvia' | 'nieve' | 'tormenta';

/** Agrupa los códigos WMO de Open-Meteo en pocos dibujos. */
function cielo(codigo: number): Cielo {
    if (codigo <= 1) return 'sol';
    if (codigo === 2) return 'parcial';
    if (codigo === 3) return 'nube';
    if (codigo <= 48) return 'niebla';
    if ((codigo >= 71 && codigo <= 77) || codigo === 85 || codigo === 86) return 'nieve';
    if (codigo >= 95) return 'tormenta';
    return 'lluvia';
}

function Sol({ x = 12, y = 12, r = 5 }) {
    return (
        <g stroke="#f5a524" strokeWidth="1.8" strokeLinecap="round">
            <circle cx={x} cy={y} r={r} fill="#fbbf24" stroke="none" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map(g => (
                <line key={g} x1={x} y1={y - r - 1.8} x2={x} y2={y - r - 3.4} transform={`rotate(${g} ${x} ${y})`} />
            ))}
        </g>
    );
}

/** Dibujo del estado del cielo; el texto con la condición va siempre junto a él. */
function IconoClima({ codigo }: { codigo: number }) {
    const tipo = cielo(codigo);
    const gris = tipo === 'lluvia' || tipo === 'tormenta' ? '#7c93ad' : '#aab8c6';

    return (
        <svg className="icono-clima" data-cielo={tipo} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            {tipo === 'sol' && <Sol />}
            {tipo === 'parcial' && <Sol x={15} y={9} r={4} />}
            {tipo !== 'sol' && (
                <path d={NUBE} fill={gris} transform={tipo === 'nube' || tipo === 'parcial' ? undefined : 'translate(0 -3)'} />
            )}
            {tipo === 'niebla' && <path d="M5 19h14M7 22h10" stroke="#8ea0b3" strokeWidth="1.8" strokeLinecap="round" />}
            {tipo === 'lluvia' && <path d="M8 18.500l-1 3M13 18.500l-1 3M18 18.500l-1 3" stroke="#2f7fd1" strokeWidth="1.8" strokeLinecap="round" />}
            {tipo === 'nieve' && <path d="M8 19.500h.01M12 22h.01M16 19.500h.01" stroke="#6bb8e8" strokeWidth="2.6" strokeLinecap="round" />}
            {tipo === 'tormenta' && <path d="M13 15l-3 4h3l-2 4 5-5h-3l2-3z" fill="#f5a524" />}
        </svg>
    );
}

export default IconoClima;
