import { esRutaValida, normalizarRuta, normalizarTrazado } from '../src/services/rutasApi.ts';
import { filtrarRutas, obtenerRutaDelDia, normalizarTexto } from '../src/utils/rutas.ts';
import { diaCorto, diaSemana, fechaCompleta, fechaHoraCorta, mesYAño } from '../src/utils/fechas.ts';
import type { Ruta, FiltrosRuta } from '../src/types/ruta.ts';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RUTAS_PATH = path.resolve(__dirname, '../public/api/rutas.json');
const rutasValidadas: Ruta[] = JSON.parse(fs.readFileSync(RUTAS_PATH, 'utf-8'));
const CATALOGO: Ruta[] = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../api/data/rutas.json'), 'utf-8'));

function assert(cond: boolean, mensaje: string) {
    if (!cond) throw new Error(mensaje);
}

export function correrPruebasRutas() {
    console.log('--- Iniciando Suite de Pruebas: Contrato de API y Servicios (QA) ---');
    let pasadas = 0;
    let fallidas = 0;

    const pruebas = [
        {
            nombre: 'Contrato de Datos: El dataset public/api/rutas.json debe contener rutas válidas',
            ejecutar: () => {
                assert(Array.isArray(rutasValidadas), 'rutasData debe ser un arreglo');
                assert(rutasValidadas.length >= 3, 'Debe haber al menos 3 rutas de ejemplo');
                rutasValidadas.forEach(r => {
                    assert(esRutaValida(r), `Ruta inválida: ${r.nombre}`);
                    assert(r.estado === 'Publicado', `Ruta ${r.nombre} no está publicada`);
                    assert(r.puntajeSustentable >= 8, `Ruta ${r.nombre} no cumple RN-02 (puntaje >= 8)`);
                });
            }
        },
        {
            nombre: 'Contrato de Datos: esRutaValida rechaza objetos que no cumplen la interfaz',
            ejecutar: () => {
                assert(!esRutaValida(null), 'null no debe ser válido');
                assert(!esRutaValida({}), 'objeto vacío no debe ser válido');
                assert(!esRutaValida({ id: 1, nombre: 'Incompleta' }), 'objeto sin campos obligatorios no debe ser válido');
                assert(!esRutaValida({ id: 'invalido', nombre: 'Test' }), 'id no numérico debe ser rechazado');
            }
        },
        {
            nombre: 'Representatividad Territorial: Al menos una ruta por cada comuna (Temuco, Pucón, Villarrica)',
            ejecutar: () => {
                const comunas = new Set(rutasValidadas.map(r => r.comuna));
                assert(comunas.has('Temuco'), 'Falta ruta para Temuco');
                assert(comunas.has('Pucón'), 'Falta ruta para Pucón');
                assert(comunas.has('Villarrica'), 'Falta ruta para Villarrica');
            }
        },
        {
            nombre: 'Filtrado Multicriterio: filtrarRutas normaliza tildes correctamente (BUG-12)',
            ejecutar: () => {
                const conTilde = filtrarRutas(rutasValidadas, { comuna: 'Pucón' });
                const sinTilde = filtrarRutas(rutasValidadas, { comuna: 'pucon' });
                assert(conTilde.length > 0, 'Debe encontrar rutas con tilde');
                assert(conTilde.length === sinTilde.length, 'Debe arrojar la misma cantidad sin tilde');
            }
        },
        {
            nombre: 'Filtrado por Dificultad y Actividad',
            ejecutar: () => {
                const faciles = filtrarRutas(rutasValidadas, { dificultad: 'Fácil' });
                assert(faciles.length > 0, 'Debe encontrar rutas fáciles');
                faciles.forEach(r => assert(r.dificultad === 'Fácil', 'Todas deben ser Fáciles'));

                const senderismo = filtrarRutas(rutasValidadas, { tipoActividad: 'Senderismo' });
                assert(senderismo.length > 0, 'Debe encontrar rutas de senderismo');
            }
        },
        {
            nombre: 'Ruta del Día (HU-10): Selección determinista y rotación',
            ejecutar: () => {
                const fecha1 = new Date(2026, 10, 8);
                const r1 = obtenerRutaDelDia(rutasValidadas, 'Temuco', fecha1);
                const r2 = obtenerRutaDelDia(rutasValidadas, 'Temuco', fecha1);
                assert(r1 !== null, 'Debe retornar una ruta');
                assert(r1?.id === r2?.id, 'Misma fecha debe dar la misma ruta');

                const rInexistente = obtenerRutaDelDia(rutasValidadas, 'CiudadInexistente');
                assert(rInexistente === null, 'Comuna inexistente debe retornar null');
            }
        },
        {
            nombre: 'Trazado oficial: normalizarRuta conserva un trazado [latitud, longitud] válido',
            ejecutar: () => {
                const trazado: [number, number][] = [[-38.7297, -72.5898], [-38.7280, -72.5905], [-38.7245, -72.5881]];
                const cruda = { ...rutasValidadas[0], trazado };
                const normalizada = normalizarRuta(cruda);
                assert(Array.isArray(normalizada.trazado), 'El trazado debe sobrevivir a la normalización');
                assert(normalizada.trazado!.length === 3, 'Debe conservar todos los puntos');
                assert(normalizada.trazado![0][0] === -38.7297 && normalizada.trazado![0][1] === -72.5898,
                    'Debe mantener el orden [latitud, longitud]');
                assert(normalizada.trazado !== trazado, 'Debe ser una copia, no la misma referencia');
            }
        },
        {
            nombre: 'Antes de ir: normalizarRuta conserva advertencias y checklist, y descarta valores inválidos',
            ejecutar: () => {
                const cruda = { ...rutasValidadas[0], advertencias: ['Revisa la alerta volcánica', 3, ''], equipamiento: ['Agua', null], equipoEspecial: true };
                const n = normalizarRuta(cruda);
                assert(n.advertencias!.length === 1 && n.advertencias![0] === 'Revisa la alerta volcánica', 'Solo quedan textos válidos');
                assert(n.equipamiento!.length === 1, 'El equipamiento descarta valores que no son texto');
                assert(n.equipoEspecial === true, 'Se conserva el aviso de equipo especial');
                const vacia = normalizarRuta(rutasValidadas[0]);
                assert(vacia.advertencias!.length === 0 && vacia.equipoEspecial === false, 'Sin datos no inventa avisos');
            }
        },
        {
            nombre: 'Antes de ir: todas las rutas del catálogo traen checklist y las de volcán advierten la alerta volcánica',
            ejecutar: () => {
                assert(CATALOGO.length === 54, 'El catálogo debe tener 54 rutas');
                for (const r of CATALOGO) {
                    assert((r.equipamiento ?? []).length > 0, `La ruta ${r.nombre} no tiene checklist`);
                }
                const ascenso = CATALOGO.find(r => r.nombre === 'Ascenso Volcán Villarrica');
                assert(!!ascenso && ascenso.equipoEspecial === true, 'El ascenso al volcán exige equipo especial');
                assert(ascenso!.advertencias!.some(a => a.includes('SERNAGEOMIN')), 'El ascenso debe advertir la alerta volcánica');
                assert(ascenso!.advertencias!.some(a => a.includes('guía certificado')), 'El ascenso debe exigir guía');
            }
        },
        {
            nombre: 'Fuentes abiertas: fotos con licencia libre y ningún dato tomado de Wikiloc',
            ejecutar: () => {
                const texto = JSON.stringify(CATALOGO).toLowerCase();
                assert(!texto.includes('wikiloc'), 'El catálogo no debe tener datos ni enlaces de Wikiloc');
                for (const r of CATALOGO.filter(x => x.creditoImagen)) {
                    assert(/\((CC BY(-SA)? [\d.]+|CC0|Public domain)\), Wikimedia Commons$/.test(r.creditoImagen!),
                        `La foto de ${r.nombre} debe indicar autor y licencia libre`);
                    assert((r.fuenteImagen ?? '').startsWith('https://commons.wikimedia.org/'),
                        `La foto de ${r.nombre} debe enlazar a su página en Wikimedia Commons`);
                }
            }
        },
        {
            nombre: 'Trazado oficial: normalizarTrazado descarta trazados mal formados',
            ejecutar: () => {
                assert(normalizarTrazado(undefined) === undefined, 'Sin trazado debe quedar undefined');
                assert(normalizarTrazado([[-38.7, -72.5]]) === undefined, 'Un solo punto no es un recorrido');
                assert(normalizarTrazado([[-38.7, -72.5], ['-38.8', -72.6]]) === undefined, 'Coordenadas como texto se rechazan');
                assert(normalizarTrazado([[-38.7, -72.5], [-38.8]]) === undefined, 'Puntos incompletos se rechazan');
                assert(normalizarTrazado([[-38.7, -72.5], [-138.8, -72.6]]) === undefined, 'Latitud fuera de rango se rechaza');
                assert(normalizarTrazado([[-38.7, -72.5], [NaN, -72.6]]) === undefined, 'NaN se rechaza');
                assert(normalizarRuta(rutasValidadas[0]).trazado === undefined, 'Una ruta sin trazado no inventa uno');
            }
        },
        {
            nombre: 'Ruta del día: cambia al azar, sin orden fijo ni repetir el día anterior',
            ejecutar: () => {
                const comuna = 'Temuco';
                const deTemuco = filtrarRutas(rutasValidadas, { comuna });
                const ids: number[] = [];
                for (let d = 0; d < 120; d++) {
                    const r = obtenerRutaDelDia(rutasValidadas, comuna, new Date(2026, 11, 1 + d));
                    assert(r !== null, 'Debe retornar una ruta');
                    ids.push(r!.id);
                }
                for (let d = 1; d < ids.length; d++) {
                    assert(ids[d] !== ids[d - 1], `Se repitió la ruta en días seguidos (día ${d})`);
                }
                assert(new Set(ids).size === deTemuco.length, 'Con el tiempo deben aparecer todas las rutas de la comuna');
                // El orden antiguo recorría las rutas en ciclo (día % cantidad): no debe seguir ese patrón.
                const ciclica = ids.every((id, d) => d < deTemuco.length || id === ids[d - deTemuco.length]);
                assert(!ciclica, 'La selección no debe repetirse en un ciclo fijo');
            }
        },
        {
            nombre: 'Fechas: los nombres escritos a mano coinciden con Intl en es-CL y en-US todo el año',
            ejecutar: () => {
                const idiomas: ['es' | 'en', string][] = [['es', 'es-CL'], ['en', 'en-US']];
                for (let d = 0; d < 366; d++) {
                    const fecha = new Date(2028, 0, 1 + d);
                    idiomas.forEach(([idioma, locale]) => {
                        const igual = (obtenido: string, opciones: Intl.DateTimeFormatOptions) => {
                            const esperado = fecha.toLocaleDateString(locale, opciones);
                            assert(obtenido === esperado, `${locale}: "${obtenido}" en vez de "${esperado}"`);
                        };
                        igual(diaSemana(fecha, idioma), { weekday: 'long' });
                        igual(diaSemana(fecha, idioma, true), { weekday: 'short' });
                        igual(mesYAño(fecha, idioma), { month: 'long', year: 'numeric' });
                        igual(diaCorto(fecha, idioma), { weekday: 'short', day: 'numeric' });
                        igual(fechaCompleta(fecha, idioma), { dateStyle: 'full' });
                        igual(fechaCompleta(fecha, idioma), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
                        // Hora: Intl puede separar con espacios especiales; se comparan como espacios normales.
                        const conHora = new Date(2028, 0, 1 + d, d % 24, (d * 7) % 60);
                        const esperado = conHora.toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' }).replace(/\s/g, ' ');
                        assert(fechaHoraCorta(conHora, idioma) === esperado, `${locale}: "${fechaHoraCorta(conHora, idioma)}" en vez de "${esperado}"`);
                    });
                }
            }
        },
        {
            nombre: 'Metadatos Geográficos: Coordenadas y formato WebP',
            ejecutar: () => {
                rutasValidadas.forEach(r => {
                    assert(r.ubicacionInicio && typeof r.ubicacionInicio.latitud === 'number', 'Latitud requerida');
                    assert(typeof r.ubicacionInicio.longitud === 'number', 'Longitud requerida');
                    assert(r.imagen.endsWith('.webp'), 'Formato de imagen debe ser WebP');
                });
            }
        }
    ];

    pruebas.forEach(p => {
        try {
            p.ejecutar();
            pasadas++;
            console.log(`  ✓ ${p.nombre}`);
        } catch (err: any) {
            fallidas++;
            console.error(`  ✗ ${p.nombre}: ${err.message}`);
        }
    });

    console.log(`\nResumen: Total: ${pruebas.length} | Pasadas: ${pasadas} | Fallidas: ${fallidas}`);
    if (fallidas > 0) throw new Error(`${fallidas} prueba(s) fallaron`);
    return { total: pruebas.length, pasadas, fallidas };
}

correrPruebasRutas();
