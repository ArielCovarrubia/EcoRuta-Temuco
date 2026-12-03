import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import type { Plugin } from 'vite';
import type { OutputBundle, OutputChunk } from 'rollup';
import react from '@vitejs/plugin-react';

const leerJson = (archivo: string) => JSON.parse(readFileSync(resolve(process.cwd(), archivo), 'utf-8'));

/**
 * Agrega a react.html un script que corre antes que React: adelanta la descarga de la foto
 * principal de la página (portada de la comuna o foto de la ruta), pide las rutas a la API
 * y abre la conexión con la API y con el servicio del clima.
 * Los datos salen del mismo catálogo y de las medidas de las fotos que usa la aplicación.
 */
function arranqueRapido(api: string): Plugin {
    return {
        name: 'ecoruta-arranque-rapido',
        transformIndexHtml(_html, ctx) {
            const anchos: Record<string, number> = leerJson('src/utils/imagenes.json');
            const rutas: { id: number; imagen: string }[] = leerJson('api/data/rutas.json');
            const fotoDeRuta = Object.fromEntries(rutas.map(r => [r.id, r.imagen.split('/').pop()]));

            const script = `(function () {
    var base = 'assets/imagenes/';
    var anchos = ${JSON.stringify(anchos)};
    var fotoDeRuta = ${JSON.stringify(fotoDeRuta)};
    var api = ${JSON.stringify(api)};
    var hash = location.hash;
    // Igual que el componente Imagen: copias de 400 y 750 px más el original.
    function precargar(nombre, sizes) {
        var ancho = anchos[nombre];
        var link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = base + nombre;
        if (ancho) {
            link.setAttribute('imagesrcset', [base + '400/' + nombre + ' 400w', ancho > 750 ? base + '750/' + nombre + ' 750w' : '', base + nombre + ' ' + ancho + 'w'].filter(Boolean).join(', '));
            link.setAttribute('imagesizes', sizes);
        }
        link.setAttribute('fetchpriority', 'high');
        document.head.appendChild(link);
    }
    var comuna = (hash.match(/^#\\/(temuco|pucon|villarrica)\\/?$/) || [])[1];
    if (comuna) precargar('baner-' + comuna + '.webp', '100vw');
    var portada = { '#/contacto': 'contacto.webp', '#/sustentabilidad': 'araucania.webp' }[hash];
    if (portada) precargar(portada, '100vw');
    var id = (hash.match(/^#\\/ruta\\/(\\d+)$/) || [])[1];
    if (id && fotoDeRuta[id]) precargar(fotoDeRuta[id], '(min-width: 1260px) 1140px, 100vw');
    // Las rutas se piden ya, mientras se descarga el código de la página (rutasApi.ts las usa).
    window.__rutasApi = fetch(api + '/api/v1/rutas')
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
})();`;

            const conexiones = [api, 'https://api.open-meteo.com']
                .filter(origen => /^https?:\/\//.test(origen))
                .map(origen => ({ tag: 'link', attrs: { rel: 'preconnect', href: origen, crossorigin: '' }, injectTo: 'head' as const }));

            const etiquetas = [...conexiones, { tag: 'script', children: script, injectTo: 'head' as const }];
            const paginas = ctx.bundle && archivosDePaginas(ctx.bundle);
            if (paginas) {
                // Va al comienzo del body: así los estilos quedan después de los principales.
                etiquetas.push({ tag: 'script', children: `(function () {
    var paginas = ${JSON.stringify(paginas)};
    var ruta = location.hash.replace(/^#/, '').split('?')[0];
    var pagina = paginas[/^\\/ruta\\/\\d+$/.test(ruta) ? 'ruta' : ruta];
    if (!pagina) return;
    // Código y estilos de la página se piden junto con el código principal, no después.
    pagina.css.forEach(function (href) {
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        document.head.appendChild(link);
    });
    pagina.js.forEach(function (href) {
        var link = document.createElement('link');
        link.rel = 'modulepreload';
        link.href = href;
        document.head.appendChild(link);
    });
})();`, injectTo: 'body-prepend' as const });
            }
            return etiquetas;
        }
    };
}

/** Páginas que se descargan aparte (lazy) y el módulo con que empiezan. */
const PAGINAS_DIFERIDAS: Record<string, string> = {
    '/contacto': 'src/pages/Contacto.tsx',
    '/sustentabilidad': 'src/pages/Sustentabilidad.tsx',
    '/mis-inscripciones': 'src/pages/MisInscripciones.tsx',
    ruta: 'src/pages/DetalleRuta.tsx'
};

/** Archivos JS y CSS que necesita cada página diferida, sacados del resultado del build. */
function archivosDePaginas(bundle: OutputBundle) {
    const trozos = Object.values(bundle).filter((t): t is OutputChunk => t.type === 'chunk');
    const porNombre = new Map(trozos.map(t => [t.fileName, t]));
    const resultado: Record<string, { js: string[]; css: string[] }> = {};
    // Lo que ya carga la página principal no se vuelve a pedir.
    const principales = new Set<string>();
    const marcar = (trozo: OutputChunk) => {
        if (principales.has(trozo.fileName)) return;
        principales.add(trozo.fileName);
        trozo.imports.forEach(nombre => { const otro = porNombre.get(nombre); if (otro) marcar(otro); });
    };
    trozos.filter(t => t.isEntry).forEach(marcar);

    for (const [ruta, modulo] of Object.entries(PAGINAS_DIFERIDAS)) {
        const inicio = trozos.find(t => t.facadeModuleId?.replace(/\\/g, '/').endsWith(modulo));
        if (!inicio) continue;
        const js = new Set<string>();
        const css = new Set<string>();
        const visitar = (trozo: OutputChunk) => {
            if (principales.has(trozo.fileName) || js.has(trozo.fileName)) return;
            js.add(trozo.fileName);
            trozo.viteMetadata?.importedCss.forEach(archivo => css.add(archivo));
            trozo.imports.forEach(nombre => { const otro = porNombre.get(nombre); if (otro) visitar(otro); });
        };
        visitar(inicio);
        resultado[ruta] = { js: [...js].map(f => `./${f}`), css: [...css].map(f => `./${f}`) };
    }
    // La página de una ruta también muestra el respaldo local mientras responde la API.
    const respaldo = trozos.find(t => t.moduleIds.some(id => id.replace(/\\/g, '/').endsWith('api/data/rutas.json')));
    if (respaldo && resultado.ruta) resultado.ruta.js.push(`./${respaldo.fileName}`);
    return resultado;
}

export default defineConfig(({ mode }) => {
    const api = (loadEnv(mode, process.cwd(), '').VITE_API_URL || '').replace(/\/+$/, '');

    return {
        plugins: [react(), arranqueRapido(api)],
        base: './',
        server: {
            proxy: {
                '/api/v1': {
                    target: 'http://localhost:3001',
                    changeOrigin: true
                }
            }
        },
        build: {
            rollupOptions: {
                input: 'react.html'
            }
        }
    };
});
