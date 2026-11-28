import React, { useState, useEffect } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta, traducirValor } from '../i18n/rutas';
import { hoyLocal } from '../utils/fechas';
import { enviarInscripcionApi } from '../services/rutasApi.ts';
import type { Inscripcion, Ruta } from '../types/ruta.ts';

export interface FormularioInscripcionProps {
    rutas?: Ruta[];
    rutaIdInicial?: number;
    rutaPredeterminada?: string;
    dificultadRuta?: string;
    rutaId?: number | string;
    origen?: 'api' | 'respaldo' | null;
}

export const FormularioInscripcion: React.FC<FormularioInscripcionProps> = ({
    rutas = [],
    rutaIdInicial,
    rutaPredeterminada = '',
    dificultadRuta = '',
    rutaId: propRutaId,
    origen = null
}) => {
    const { idioma, t } = useIdioma();

    // 1. Estados
    const idPorDefecto = rutaIdInicial ?? (propRutaId ? Number(propRutaId) : (rutas[0]?.id ?? 1));
    const [rutaId, setRutaId] = useState<number>(idPorDefecto);
    const [nombre, setNombre] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [telefono, setTelefono] = useState<string>('');
    const [cupos, setCupos] = useState<number>(1);
    const [fechaSalida, setFechaSalida] = useState<string>('');
    const [nivelExperiencia, setNivelExperiencia] = useState<string>('Principiante');
    const [aceptaTerminos, setAceptaTerminos] = useState<boolean>(false);
    const [mostrarTerminos, setMostrarTerminos] = useState<boolean>(false);

    // Sincronizar rutaId si cargan rutas asíncronamente
    useEffect(() => {
        if (rutas.length > 0 && (!rutaId || !rutas.some(r => r.id === rutaId))) {
            setRutaId(rutaIdInicial ?? rutas[0].id);
        }
    }, [rutas, rutaIdInicial]);

    // Ruta activa para calcular advertencias y metadatos
    const rutaActual = rutas.find(r => r.id === rutaId);

    // Estados UI
    const [errores, setErrores] = useState<{ [key: string]: string }>({});
    const [mensajeExito, setMensajeExito] = useState<string>('');
    const [cargando, setCargando] = useState<boolean>(false);

    // 2. Seguridad (RN-04): una persona principiante no puede inscribirse en una ruta difícil
    const inscripcionBloqueada =
        nivelExperiencia === 'Principiante' &&
        (rutaActual?.dificultad === 'Difícil' || (!rutaActual && dificultadRuta === 'Difícil'));

    const fechaMinima = hoyLocal();

    const validarFormulario = (): boolean => {
        const nuevosErrores: { [key: string]: string } = {};
        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!nombre.trim()) nuevosErrores.nombre = t('inscription.nameRequired');
        if (!email.trim() || !regexEmail.test(email)) nuevosErrores.email = t('contact.emailInvalid');
        if (!fechaSalida) nuevosErrores.fechaSalida = t('extra.dateRequired');
        if (cupos < 1 || cupos > 5) nuevosErrores.cupos = t('inscription.spotsInvalid');
        if (!aceptaTerminos) nuevosErrores.aceptaTerminos = t('extra.termsRequired');

        setErrores(nuevosErrores);
        return Object.keys(nuevosErrores).length === 0;
    };

    // 3. Solicitud HTTP POST /api/v1/inscripciones (HU-27 / RN-08)
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setMensajeExito('');

        if (origen === 'respaldo') {
            setErrores({ general: t('extra.offline') });
            return;
        }

        // El botón ya está deshabilitado; esto cubre cualquier otro intento de envío.
        if (inscripcionBloqueada) return;

        if (!validarFormulario()) return;

        setCargando(true);
        const cargaUtil: Inscripcion = {
            rutaId,
            nombreCompleto: nombre.trim(),
            correo: email.trim(),
            telefono: telefono.trim() || undefined,
            cantidadPersonas: cupos,
            fechaSalida,
            nivelExperiencia: nivelExperiencia as Inscripcion['nivelExperiencia'],
            aceptaCondiciones: aceptaTerminos
        };

        try {
            const respuesta = await enviarInscripcionApi(cargaUtil);
            setMensajeExito(t('extra.registered', {
                name: nombre.trim(),
                id: respuesta.id,
                spots: cupos,
                route: rutaActual ? textosRuta(rutaActual, idioma).nombre : ''
            }));
            setNombre('');
            setEmail('');
            setTelefono('');
            setCupos(1);
            setFechaSalida('');
            setAceptaTerminos(false);
            setErrores({});
        } catch (err) {
            setErrores({ general: err instanceof Error && err.message ? err.message : t('extra.sendError') });
        } finally {
            setCargando(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="tarjeta-formulario" noValidate style={{ marginTop: '1.5rem' }}>
            <h3>{t('inscription.title')}</h3>

            {origen === 'respaldo' && (
                <div className="aviso-modo-respaldo" role="status">
                    ℹ️ <strong>{t('extra.offlineTitle')}</strong> {t('extra.offline')}
                </div>
            )}

            {errores.general && (
                <div className="mensaje-error" role="alert">
                    {errores.general}
                </div>
            )}

            <div className="campo-grupo">
                <label htmlFor="ins-ruta">{t('extra.route')}</label>
                {rutas && rutas.length > 0 ? (
                    <select
                        id="ins-ruta"
                        value={rutaId}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRutaId(Number(e.target.value))}
                    >
                        {rutas.map(r => (
                            <option key={r.id} value={r.id}>
                                {textosRuta(r, idioma).nombre} ({r.comuna}) — {t('modal.difficulty')} {traducirValor(r.dificultad, t)}
                            </option>
                        ))}
                    </select>
                ) : (
                    <input
                        type="text"
                        id="ins-ruta"
                        value={rutaPredeterminada || 'Cargando rutas...'}
                        readOnly
                    />
                )}
            </div>

            <div className="campo-grupo">
                <label htmlFor="ins-nombre">{t('inscription.fullName')}</label>
                <input
                    type="text"
                    id="ins-nombre"
                    value={nombre}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNombre(e.target.value)}
                    placeholder={t('inscription.namePlaceholder')}
                    className={errores.nombre ? 'invalido' : ''}
                />
                {errores.nombre && <span className="mensaje-error" role="alert">{errores.nombre}</span>}
            </div>

            <div className="campo-grupo">
                <label htmlFor="ins-email">{t('inscription.email')}</label>
                <input
                    type="email"
                    id="ins-email"
                    value={email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                    placeholder={t('contact.emailPlaceholder')}
                    className={errores.email ? 'invalido' : ''}
                />
                {errores.email && <span className="mensaje-error" role="alert">{errores.email}</span>}
            </div>

            <div className="campo-grupo">
                <label htmlFor="ins-telefono">{t('inscription.phone')}</label>
                <input
                    type="tel"
                    id="ins-telefono"
                    value={telefono}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTelefono(e.target.value)}
                    placeholder="+56 9 1234 5678"
                />
            </div>

            <div className="campo-grupo">
                <label htmlFor="ins-fecha">{t('extra.date')}</label>
                <input
                    type="date"
                    id="ins-fecha"
                    min={fechaMinima}
                    value={fechaSalida}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFechaSalida(e.target.value)}
                    className={errores.fechaSalida ? 'invalido' : ''}
                />
                {errores.fechaSalida && <span className="mensaje-error" role="alert">{errores.fechaSalida}</span>}
            </div>

            <div className="campo-grupo">
                <label htmlFor="ins-experiencia">{t('extra.experience')}</label>
                <select
                    id="ins-experiencia"
                    value={nivelExperiencia}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setNivelExperiencia(e.target.value)}
                >
                    <option value="Principiante">{t('extra.beginner')}</option>
                    <option value="Intermedio">{t('extra.intermediate')}</option>
                    <option value="Avanzado">{t('extra.advanced')}</option>
                </select>
            </div>

            {inscripcionBloqueada && (
                <div id="ins-aviso-seguridad" className="aviso-seguridad" role="alert">
                    <strong>{t('extra.safetyTitle')}</strong> {t('extra.safety', { name: rutaActual ? textosRuta(rutaActual, idioma).nombre : '' })}
                </div>
            )}

            <div className="campo-grupo">
                <label htmlFor="ins-cupos">{t('inscription.spots')}</label>
                <input
                    type="number"
                    id="ins-cupos"
                    min="1"
                    max="5"
                    value={cupos}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCupos(parseInt(e.target.value, 10) || 1)}
                    className={errores.cupos ? 'invalido' : ''}
                />
                {errores.cupos && <span className="mensaje-error" role="alert">{errores.cupos}</span>}
            </div>

            <div className="campo-grupo" style={{ flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                <input
                    type="checkbox"
                    id="ins-terminos"
                    checked={aceptaTerminos}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAceptaTerminos(e.target.checked)}
                />
                <label htmlFor="ins-terminos" style={{ marginBottom: 0 }}>
                    {t('extra.acceptTerms')}
                </label>
            </div>
            {errores.aceptaTerminos && <span className="mensaje-error" role="alert">{errores.aceptaTerminos}</span>}
            <div style={{ marginTop: '0.4rem', marginBottom: '0.5rem' }}>
                <button
                    type="button"
                    onClick={() => setMostrarTerminos(!mostrarTerminos)}
                    aria-expanded={mostrarTerminos}
                    className="btn-toggle-terminos"
                >
                    {t(mostrarTerminos ? 'extra.hideTerms' : 'extra.showTerms')}
                </button>
            </div>

            {mostrarTerminos && (
                <div className="panel-terminos-desplegable" role="region" aria-live="polite">
                    <h4>{t('extra.termsTitle')}</h4>
                    <ul>
                        {[1, 2, 3, 4, 5].map(n => (
                            <li key={n}>
                                <strong>{t(`extra.term${n}Title`)}</strong> {t(`extra.term${n}`)}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            <button
                type="submit"
                className="btn-submit"
                disabled={cargando || origen === 'respaldo' || inscripcionBloqueada}
                aria-describedby={inscripcionBloqueada ? 'ins-aviso-seguridad' : undefined}
                style={{ marginTop: '1rem' }}
                title={origen === 'respaldo' ? t('extra.unavailable') : undefined}
            >
                {t(cargando ? 'extra.sending'
                    : origen === 'respaldo' ? 'extra.unavailable'
                    : inscripcionBloqueada ? 'extra.notAllowed'
                    : 'inscription.submit')}
            </button>

            {mensajeExito && (
                <p className="mensaje-exito" role="status" aria-live="polite" style={{ marginTop: '1rem' }}>
                    {mensajeExito}
                </p>
            )}
        </form>
    );
};