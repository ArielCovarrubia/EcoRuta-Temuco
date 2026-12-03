// Estilos de las páginas de información: se descargan con la primera página o componente que los usa.
import '../styles/paginas-info.css';

/** Ilustración del estado vacío de "Mis inscripciones": mochila, brújula, boleto y hojas. */
function IlustracionMochila() {
    return (
        <svg className="ilustracion-mochila" viewBox="0 0 160 140" aria-hidden="true" focusable="false">
            <circle cx="80" cy="70" r="62" fill="#e6f2e9" />
            {/* hojas */}
            <path d="M120 40c14-6 22 2 22 2s-6 14-22 10c-4-1-4-10 0-12z" fill="#8fc79a" />
            <path d="M121 47l18-5" stroke="#4f8f5f" strokeWidth="1.5" fill="none" />
            <path d="M30 36c-12-8-20-1-20-1s5 13 19 11c4-1 5-8 1-10z" fill="#b5dbbd" />
            {/* mochila */}
            <rect x="52" y="34" width="52" height="70" rx="16" fill="#5f8f4e" />
            <path d="M66 34v-6a12 12 0 0 1 24 0v6" fill="none" stroke="#46703a" strokeWidth="5" />
            <rect x="60" y="66" width="36" height="28" rx="8" fill="#7aa866" />
            <path d="M60 74h36" stroke="#46703a" strokeWidth="2.5" />
            <rect x="74" y="70" width="8" height="8" rx="2" fill="#e9d9a8" />
            <path d="M58 46c8 4 32 4 40 0" fill="none" stroke="#46703a" strokeWidth="2.5" />
            {/* brújula */}
            <circle cx="50" cy="96" r="17" fill="#ffffff" stroke="#2e5e3e" strokeWidth="3" />
            <path d="M50 84l4 12-4 12-4-12z" fill="#c0392b" />
            <path d="M50 96l4 12h-8z" fill="#2e5e3e" />
            <circle cx="50" cy="96" r="2" fill="#2e5e3e" />
            {/* boleto */}
            <g transform="rotate(-18 112 98)">
                <path d="M94 86h36v7a5 5 0 0 0 0 10v7H94v-7a5 5 0 0 0 0-10z" fill="#ffffff" stroke="#2e5e3e" strokeWidth="2.5" />
                <path d="M118 88v20" stroke="#2e5e3e" strokeWidth="2" strokeDasharray="3 3" />
                <path d="M100 94h12M100 100h9" stroke="#8fc79a" strokeWidth="2.5" strokeLinecap="round" />
            </g>
        </svg>
    );
}

export default IlustracionMochila;
