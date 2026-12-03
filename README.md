# Proyecto EcoRuta-Temuco / The Frontend Dropout (TFD)

## Integrantes y roles (Sprint actual)

| Nombre | Rol ágil |
|---|---|
| Ariel Covarrubia | Product Owner |
| Carlos Meléndez  | Scrum Master |
| Lisette Delgado  | Developer |
| Beatriz Martin   | Developer |
| Patricio Salazar | QA/tester |

## Descripción breve

Eco Ruta Temuco, desarrollado por The Frontend Dropout (TFD), es una plataforma web e interactiva que conecta a los turistas con la riqueza natural y cultural de la novena región, o sea la Araucanía. El objetivo de esta plataforma es visibilizar los atractivos locales y promover un Ecoturismo responsable, centralizando mapas, rutas y emprendimientos propiamente tales de la región en un solo lugar accesible.

## Tecnologías utilizadas

- HTML5 / CSS3
- JavaScript / TypeScript
- React 19
- Vite 8
- Node.js / npm
- API propia: Node.js + Express + TypeScript (desplegada en Vercel)
- Mock API REST (Emprendedores)
- Leaflet + OpenStreetMap (mapas) y Open-Meteo (clima)


## Cómo ejecutar el proyecto

### Requisitos previos

- Node.js instalado.
- npm (incluido con Node.js).
- Git.

### Instalación de dependencias

Desde la carpeta raíz del repositorio, ejecutar:

```bash
npm install
```

Este comando instala las dependencias declaradas en `package.json`.

### Ejecutar la aplicación React

```bash
npm run dev
```

La aplicación estará disponible en http://localhost:5173/react.html. Para que las rutas lleguen desde la API, levántala en otra terminal (ver más abajo); si no responde, se usa el respaldo local.

| Dirección | Página |
|---|---|
| `#/` | Inicio |
| `#/temuco`, `#/pucon`, `#/villarrica` | Rutas por comuna (admite `?dificultad=…&actividad=…`) |
| `#/ruta/:id` | Ficha de una ruta |
| `#/contacto` | Contacto |
| `#/sustentabilidad` | Criterios de sustentabilidad |
| `#/mis-inscripciones` | Consulta de inscripciones hechas en este navegador |
| `#/herramientas/puntaje` | Calculadora interna |

Todas las direcciones se pueden abrir directamente (por ejemplo, `…/index.html#/ruta/17`).

Los HTML de `paginas/` y los scripts de `js/` son la versión anterior del sitio. El sitio publicado es la versión en React.

### Compilar para producción

```bash
npm run build
```

Este comando verifica TypeScript y genera los archivos de producción en la carpeta `dist/`.

### Ejecutar las pruebas unitarias y de contrato (QA)

```bash
npm test
```

Ejecuta la suite de pruebas automatizadas sobre el contrato de datos, validadores de interfaz, filtrado multicriterio y selección determinista de la ruta del día.

### Ejecutar la API Propia de Rutas e Inscripciones (Backend)

El backend de rutas e inscripciones (Node.js + Express + TypeScript) se encuentra en la carpeta `api/`.

Para compilarlo y ejecutarlo:

```bash
# Paso 1: Instalar dependencias del backend y compilar
cd api
npm install
npm run build
cd ..

# Paso 2: Ejecutar el servidor backend
# Opción A (desde la raíz):
npm run api:dev

# Opción B (desde la carpeta api):
cd api
npm run dev
```

> Nota: Cada vez que se realicen cambios en el código TypeScript de `api/src/`, es necesario compilar nuevamente ejecutando `npm run api:build` desde la raíz (o `npm run build` dentro de `api/`).

La API quedará escuchando en `http://localhost:3001` con los siguientes endpoints principales:
- `GET /api/v1/rutas`: Listado de rutas publicadas (con filtros opcionales `comuna`, `dificultad`, `tipoActividad`, `horasMax`).
- `GET /api/v1/rutas/:id`: Detalle de una ruta individual.
- `POST /api/v1/inscripciones`: Registro de inscripción validado en el servidor (regla de privacidad RN-08).
- `GET /api/health`: Estado del servicio.

### Visualizar la compilación

```bash
npm run preview
```

Permite revisar localmente la versión compilada.


## Compilar TypeScript

Los archivos `.ts` están junto a sus `.js`. Desde la raíz, compila para renovar el JavaScript que cargan las páginas. Se requiere TypeScript 6:

```bash
npx --yes --package typescript@6 tsc -p tsconfig.json
npx --yes --package typescript@6 tsc -p tests/tsconfig.json
```

La primera orden compila los scripts de `js/`; la segunda renueva `tests/pruebas.js`.

## Estado del proyecto

- Sprint actual: Término del Sprint 3, pre-DemoDay
- Última actualización: 3 de diciembre

## Calidad y validación

- `npm test`: 14 pruebas automatizadas del frontend (contrato de datos, filtros, ruta del día, trazados, licencias de fotos y fechas).
- `npm run build`: compila TypeScript y genera el sitio sin errores.
- Validación W3C del HTML (Nu Html Checker) sobre las páginas generadas (inicio, comuna, ficha de ruta, ventana de ruta, contacto, sustentabilidad, mis inscripciones y aviso de cookies): sin errores.
- Validación W3C del CSS: solo marca `container-type` y `@container` (consultas de contenedor, CSS moderno que el validador aún no reconoce).
- Accesibilidad: navegación por teclado, textos alternativos, formularios etiquetados y menú con tamaño de texto, alto contraste y modo oscuro.

## Consumo de API / Integración

La plataforma integra múltiples fuentes de datos mediante peticiones asíncronas (`fetch` + `async/await`) con manejo controlado de errores (`try/catch`) y conmutación automática a respaldo local (`RN-05`):

1. **API Propia de Rutas (`ecoruta-api` - Node.js + Express + TypeScript):**
    - Despliegue en **Vercel** para producción (y ejecutable localmente en `http://localhost:3001`).
    - `GET /api/v1/rutas` y `GET /api/v1/rutas/:id`: entregan el catálogo publicado con trazas reales y filtros por comuna, dificultad y actividad.
    - `POST /api/v1/inscripciones`: registra inscripciones con validación en servidor (`201 Created` / `400 Bad Request`). El listado público `GET /api/v1/inscripciones` responde `403 Forbidden` en cumplimiento estricto de privacidad (`RN-08`).
    - Verificación QA del backend: ejecutar `node api/test-endpoints.js` (8 pruebas de contrato y seguridad).

2. **MockAPI REST (Emprendedores Sustentables):**
   - Endpoint: `https://6ad90babf89c5702ed9a6190.mockapi.io/emprendedores`
   - Provee el catálogo dinámico de emprendimientos locales filtrados según el sistema de evaluación sustentable de 12 puntos (`RN-02`).

3. **APIs Geográficas y Meteorológicas:**
   - **Open-Meteo:** consulta en vivo de temperatura, viento y condición climática en el punto de partida de cada ruta.
   - **OpenStreetMap + Leaflet:** visualización interactiva de rutas, puntos de partida/destino y soporte táctil accesible (`gestureHandling`).   

## Tablero Kanban

[Enlace al tablero Trello](https://trello.com/b/ALyR2lp3)

## Enlace de despliegue

- Sitio: [EcoRuta Araucanía](https://arielcovarrubia.github.io/EcoRuta-Temuco/index.html)
- API de rutas e inscripciones: [api-ecoruta.vercel.app](https://api-ecoruta.vercel.app/api/v1/rutas)
