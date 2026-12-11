import React, { useId, useState } from "react";
import { ahorrosApi } from "../../features/ahorros/ahorros_api.js";
import styles from "./ahorros_page.module.css";

const clases = (nombre) => styles[`jlc-ahorros__${nombre}`];

function CampoPassword({ t, nombre, etiqueta, nueva = false }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const placeholder =
    nueva && nombre === "password"
      ? "access.newPasswordPlaceholder"
      : `access.${nombre}Placeholder`;

  return (
    <div className={clases("clave")}>
      <label htmlFor={id}>{t(etiqueta)}</label>
      <div className={clases("campo-clave")}>
        <input
          id={id}
          name={nombre}
          type={visible ? "text" : "password"}
          autoComplete={nueva ? "new-password" : "current-password"}
          placeholder={t(placeholder)}
          minLength={nueva ? 15 : undefined}
          required
        />
        <button
          className={clases("ver-clave")}
          type="button"
          aria-label={t(
            visible ? "access.hidePassword" : "access.showPassword",
            { field: t(etiqueta) },
          )}
          onClick={() => setVisible((actual) => !actual)}
        >
          <span className={clases("icono-ojo")} aria-hidden="true">
            {visible && <span className={clases("icono-ojo-linea")} />}
          </span>
        </button>
      </div>
    </div>
  );
}

const opciones = {
  registro: {
    titulo: "access.register",
    tituloConfirmar: "access.finishRegister",
    solicitar: ahorrosApi.solicitarRegistro,
    confirmar: ahorrosApi.confirmarRegistro,
  },
  recuperacion: {
    titulo: "access.recover",
    tituloConfirmar: "access.newPassword",
    solicitar: ahorrosApi.solicitarRecuperacion,
    confirmar: ahorrosApi.confirmarRecuperacion,
  },
};

export default function AhorrosAcceso({
  t,
  idioma,
  cargando = false,
  enlace,
  mensaje,
  errorSesion,
  onIniciar,
  onCompletar,
  onSalirEnlace,
}) {
  const [modo, setModo] = useState("login");
  const [correo, setCorreo] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState(null);
  const [enviado, setEnviado] = useState(false);
  const [mostrarMensajeInicial, setMostrarMensajeInicial] = useState(true);
  const registroEnviado = enviado && modo === "registro";
  const opcion = opciones[enlace?.tipo ?? modo];
  const titulo = enlace ? opcion.tituloConfirmar : (opcion?.titulo ?? "login");
  const codigoError = error || (mostrarMensajeInicial && errorSesion);

  function cambiarModo(nuevo) {
    setError(null);
    setEnviado(false);
    setMostrarMensajeInicial(false);
    setModo(nuevo);
    if (enlace) onSalirEnlace();
  }

  async function enviar(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const password = datos.get("password");
    const confirmacion = datos.get("confirmacion");

    setError(null);
    setEnviado(false);
    setMostrarMensajeInicial(false);

    if (enlace && password !== confirmacion) {
      setError("claves_distintas");
      return;
    }

    setOcupado(true);
    try {
      if (enlace) {
        await opcion.confirmar({
          token: enlace.token,
          password,
          confirmacion,
          idioma,
        });
        onCompletar(enlace.tipo);
      } else if (opcion) {
        await opcion.solicitar({ email: correo, idioma });
        setEnviado(true);
      } else {
        await onIniciar({ email: correo, password });
      }
    } catch (fallo) {
      setError(fallo.codigo || "error");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section
      className={`${styles["jlc-ahorros"]} ${clases("acceso")}`}
      aria-labelledby="jlc-ahorros-acceso-titulo"
    >
      {cargando ? (
        <div className={clases("login")}>
          <h1 id="jlc-ahorros-acceso-titulo">{t("login")}</h1>
          <span className={clases("solo-lectores")} role="status">
            {t("loading")}
          </span>
          <div className={clases("acceso-skeleton")} aria-hidden="true">
            {[0, 1].map((campo) => (
              <div key={campo} className={clases("skeleton-campo")}>
                <span
                  className={clases("skeleton-bloque")}
                  style={{ width: "35%", height: "0.875rem" }}
                />
                <span
                  className={clases("skeleton-bloque")}
                  style={{ height: "2.75rem" }}
                />
              </div>
            ))}
            <span
              className={clases("skeleton-bloque")}
              style={{ height: "2.75rem" }}
            />
            <span
              className={clases("skeleton-bloque")}
              style={{ width: "55%", height: "0.875rem" }}
            />
          </div>
        </div>
      ) : (
        <form className={clases("login")} onSubmit={enviar} key={titulo}>
          <h1 id="jlc-ahorros-acceso-titulo">{t(titulo)}</h1>

          {codigoError && (
            <p className={clases("error")} role="alert">
              {t(`errors.${codigoError}`, { defaultValue: t("error") })}
            </p>
          )}
          {enviado && (
            <p role="status">
              {t(
                registroEnviado
                  ? "access.registrationReceived"
                  : "access.emailSent",
              )}
            </p>
          )}
          {mensaje && mostrarMensajeInicial && (
            <p role="status">{t(mensaje)}</p>
          )}

          <fieldset disabled={ocupado}>
            {!enlace && (
              <label>
                {t("email")}
                <input
                  name="email"
                  type="email"
                  autoComplete="username"
                  placeholder={t("access.emailPlaceholder")}
                  value={correo}
                  onChange={(evento) => setCorreo(evento.target.value)}
                  maxLength={254}
                  required
                />
              </label>
            )}

            {(!opcion || enlace) && (
              <CampoPassword
                t={t}
                nombre="password"
                etiqueta={enlace ? "access.newPassword" : "password"}
                nueva={Boolean(enlace)}
              />
            )}
            {enlace && (
              <CampoPassword
                t={t}
                nombre="confirmacion"
                etiqueta="access.confirmPassword"
                nueva
              />
            )}
            {!opcion && (
              <button
                className={clases("acceso-enlace")}
                type="button"
                onClick={() => cambiarModo("recuperacion")}
              >
                {t("access.forgot")}
              </button>
            )}

            <button className={clases("acceso-submit")} type="submit">
              {t(
                ocupado
                  ? "loading"
                  : enlace
                    ? "save"
                    : opcion
                      ? "access.sendLink"
                      : "login",
              )}
            </button>
            <button
              className={clases("acceso-enlace")}
              type="button"
              onClick={() => cambiarModo(opcion ? "login" : "registro")}
            >
              {t(
                registroEnviado
                  ? "login"
                  : opcion
                    ? "access.back"
                    : "access.register",
              )}
            </button>
          </fieldset>
        </form>
      )}
    </section>
  );
}
