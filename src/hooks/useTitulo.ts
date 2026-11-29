import { useEffect } from 'react';

/** Actualiza el título de la pestaña y la descripción de la página. */
export function useTitulo(titulo: string, descripcion?: string): void {
    useEffect(() => {
        document.title = titulo;
        if (!descripcion) return;
        document.querySelector('meta[name="description"]')?.setAttribute('content', descripcion);
    }, [titulo, descripcion]);
}
