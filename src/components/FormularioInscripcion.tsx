import React, { useState } from 'react';
import { useIdioma } from '../i18n/IdiomaContext';
import { textosRuta } from '../i18n/rutas';
import { fechaLarga, mañanaLocal } from '../utils/fechas';
import SelectorFecha from './SelectorFecha';
import { Trazo } from './Iconos';
import { enviarInscripcionApi } from '../services/rutasApi.ts';
import ComprobanteInscripcion from './ComprobanteInscripcion';
import { crearCodigo, guardarComprobante } from '../utils/misInscripciones';
import type { Comprobante } from '../utils/misInscripciones';
import type { Inscripcion, Ruta } from '../types/ruta.ts';

export interface FormularioInscripcionProps {
    /** Ruta en la que se inscribe la persona. */
    ruta: Ruta;
    origen?: 'api' | 'respaldo' | null;
    /** Muestra el calendario y la hora antes de los datos personales. */
    fechaPrimero?: boolean;
}

export const FormularioInscripcion: React.FC<FormularioInscripcionProps> = ({ ruta, origen = null, fechaPrimero = false }) => {
    const { idioma, t } = useIdioma();
    const { nombre: nombreRuta, horario } = textosRuta(ruta, idioma);
    const horarios = ruta.horarios ?? (ruta.horaInicio ? [ruta.horaInicio] : []);
    const horaPorDefecto = horarios.length === 1 ? horarios[0] : '';
    const dias = ruta.dias?.length ? ruta.dias : [0, 1, 2, 3, 4, 5, 6];

    // 1. Estados
    const [nombre, setNombre] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [telefono, setTelefono] = useState<string>('');
    const [cupos, setCupos] = useState<number>(1);
    const [fechaSalida, setFechaSalida] = useState<string>('');
    const [horaSalida, setHoraSalida] = useState<string>(horaPorDefecto);
    const [nivelExperiencia, setNivelExperiencia] = useState<string>('Principiante');
    const [aceptaTerminos, setAceptaTerminos] = useState<boolean>(false);
    const [mostrarTerminos, setMostrarTerminos] = useState<boolean>(false);

    // Estados UI
    const [errores, setErrores] = useState<{ [key: string]: string }>({});
    const [mensajeExito, setMensajeExito] = useState<string>('');
    const [comprobante, setComprobante] = useState<Comprobante | null>(null);
    const [cargando, setCargando] = useState<boolean>(false);

    // 2. Seguridad (RN-04): una persona principiante no puede inscribirse en una ruta difícil
    const inscripcionBloqueada = nivelExperiencia === 'Principiante' && ruta.dificultad === 'Difícil';

    // Las salidas se reservan desde el día siguiente.
    const fechaMinima = mañanaLocal();

    const validarFormulario = (): boolean => {
        const nuevosErrores: { [key: string]: string } = {};
        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!nombre.trim()) nuevosErrores.nombre = t('inscription.nameRequired');
        if (!email.trim() || !regexEmail.test(email)) nuevosErrores.email = t('contact.emailInvalid');
        if (!fechaSalida) nuevosErrores.fechaSalida = t('extra.dateRequired');
        if (!horaSalida) nuevosErrores.horaSalida = t('extra.timeRequired');
        if (cupos < 1 || cupos > 5) nuevosErrores.cupos = t('inscription.spotsInvalid');
        if (!aceptaTerminos) nuevosErrores.aceptaTerminos = t('extra.termsRequired');

        setErrores(nuevosErrores);
        return Object.keys(nuevosErrores).length === 0;
    };

    // 3. Solicitud HTTP POST /api/v1/inscripciones (HU-27 / RN-08)
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setMensajeExito('');
        setComprobante(null);

        if (origen === 'respaldo') {
            setErrores({ general: t('extra.offline') });
            return;
        }

        // El botón ya está deshabilitado; esto cubre cualquier otro intento de envío.
        if (inscripcionBloqueada) return;

        if (!validarFormulario()) return;

        setCargando(true);
        const cargaUtil: Inscripcion = {
            rutaId: ruta.id,
            nombreCompleto: nombre.trim(),
            correo: email.trim(),
            telefono: telefono.trim() || undefined,
            cantidadPersonas: cupos,
            fechaSalida,
            horaSalida,
            nivelExperiencia: nivelExperiencia as Inscripcion['nivelExperiencia'],
            aceptaCondiciones: aceptaTerminos
        };

        try {
            const respuesta = await enviarInscripcionApi(cargaUtil);
            const nuevo: Comprobante = {
                codigo: crearCodigo(respuesta.id, respuesta.fechaRegistro),
                id: respuesta.id,
                rutaId: ruta.id,
                ruta: nombreRuta,
                fechaSalida,
                horaSalida,
                cupos,
                fechaRegistro: respuesta.fechaRegistro
            };
            guardarComprobante(nuevo);
            setComprobante(nuevo);
            setMensajeExito(t('extra.registered', {
                name: nombre.trim(),
                id: respuesta.id,
                spots: cupos,
                route: nombreRuta
            }));
            setNombre('');
            setEmail('');
            setTelefono('');
            setCupos(1);
            setFechaSalida('');
            setHoraSalida(horaPorDefecto);
            setAceptaTerminos(false);
            setErrores({});
        } catch (err) {
            setErrores({ general: err instanceof Error && err.message ? err.message : t('extra.sendError') });
        } finally {
            setCargando(false);
        }
    };

    const salida = (
        <>
            <fieldset className="campo-grupo campo-fieldset">
                <legend>{t('extra.date')}</legend>
                {horario && <p className="campo-ayuda">{t('extra.available', { schedule: horario })}</p>}
                <SelectorFecha valor={fechaSalida} minima={fechaMinima} dias={dias} alElegir={setFechaSalida} />
                {errores.fechaSalida && <span className="mensaje-error" role="alert">{errores.fechaSalida}</span>}
            </fieldset>

            <fieldset className="campo-grupo campo-fieldset">
                <legend>{t('extra.time')}</legend>
                {horarios.length > 0 ? (
                    <div className="horarios">
                        {horarios.map(h => (
                            <label key={h} className="horario-opcion">
                                <input type="radio" name="ins-hora" value={h} checked={horaSalida === h} onChange={() => setHoraSalida(h)} />
                                <span><Trazo nombre="reloj" />{h}</span>
                            </label>
                        ))}
                    </div>
                ) : (
                    <input type="time" id="ins-hora" aria-label={t('extra.time')} value={horaSalida} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setHoraSalida(e.target.value)} />
                )}
                {errores.horaSalida && <span className="mensaje-error" role="alert">{errores.horaSalida}</span>}
            </fieldset>

            {fechaSalida && horaSalida && (
                <p className="salida-elegida" role="status">
                    {t('extra.chosen', { date: fechaLarga(fechaSalida, idioma), time: horaSalida })}
                </p>
            )}
        </>
    );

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

            {fechaPrimero && salida}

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

            {!fechaPrimero && salida}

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
                    <strong>{t('extra.safetyTitle')}</strong> {t('extra.safety', { name: nombreRuta })}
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

            <div className="campo-grupo campo-terminos">
                <input
                    type="checkbox"
                    id="ins-terminos"
                    checked={aceptaTerminos}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAceptaTerminos(e.target.checked)}
                />
                <label htmlFor="ins-terminos">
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
                    <Trazo nombre="info" />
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
            {comprobante && <ComprobanteInscripcion comprobante={comprobante} />}
        </form>
    );
};