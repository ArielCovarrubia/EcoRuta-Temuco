import React from 'react';
import ReactDOM from 'react-dom/client';

import App from './App';
import { ProveedorPreferencias } from './context/PreferenciasContext';
import { ProveedorRutas } from './context/RutasContext';
import { ProveedorFavoritos } from './context/FavoritosContext';
import '../css/style.css';
import '../css/buscador.css';
import './styles/ajustes.css';
import './styles/diseno.css';
import './styles/ciudad.css';
import './styles/paginas-info.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <ProveedorPreferencias>
            <ProveedorRutas>
                <ProveedorFavoritos>
                    <App />
                </ProveedorFavoritos>
            </ProveedorRutas>
        </ProveedorPreferencias>
    </React.StrictMode>
);
