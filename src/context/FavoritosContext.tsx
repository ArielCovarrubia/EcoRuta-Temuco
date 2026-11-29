import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

function leerFavoritos(): number[] {
    try {
        const guardados: unknown = JSON.parse(localStorage.getItem('favoritos') || '[]');
        return Array.isArray(guardados) ? guardados.map(Number).filter(Number.isFinite) : [];
    } catch {
        return [];
    }
}

const FavoritosContext = createContext<{ favoritos: number[]; alternar: (id: number) => void }>({
    favoritos: [], alternar: () => {}
});

/** Estado compartido: el corazón de la tarjeta, la ventana y la ficha siempre coinciden. */
export function ProveedorFavoritos({ children }: { children: ReactNode }) {
    const [favoritos, setFavoritos] = useState(leerFavoritos);

    function alternar(id: number) {
        const nuevos = favoritos.includes(id)
            ? favoritos.filter(f => f !== id)
            : [...favoritos, id];
        try {
            localStorage.setItem('favoritos', JSON.stringify(nuevos));
        } catch { /* sin almacenamiento */ }
        setFavoritos(nuevos);
    }

    return (
        <FavoritosContext.Provider value={{ favoritos, alternar }}>
            {children}
        </FavoritosContext.Provider>
    );
}

export const useFavoritos = () => useContext(FavoritosContext);
