import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ahorrosApi } from "../../features/ahorros/ahorros_api.js";
import { formatearCOP } from "../../shared/formato.js";
import styles from "./ahorros_page.module.css";

export default function AhorrosPage() {
  const { t, i18n } = useTranslation("site", { keyPrefix: "ahorros" });
  const [panel, setPanel] = useState(null);
  const [revision, setRevision] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState(null);
  const [guardado, setGuardado] = useState(false);
  const intento = useRef(null);
  const idioma = i18n.resolvedLanguage;
  const dinero = (valor) => formatearCOP(BigInt(valor), idioma);

  useEffect(() => {
    const controlador = new AbortController();
    const { signal } = controlador;

    async function cargar() {
      try {
        const { usuario } = await ahorrosApi.sesion(signal);
        const listado = await ahorrosApi.listar(signal);
        if (!signal.aborted) setPanel({ usuario, ...listado });
      } catch (fallo) {
        if (signal.aborted) return;
        if (fallo.codigo === "sesion_requerida") {
          setPanel({ usuario: null });
        } else {
          setPanel({ error: fallo.codigo || "error" });
        }
      }
    }

    cargar();
    return () => controlador.abort();
  }, [revision]);

  function recargar() {
    setPanel(null);
    setRevision((anterior) => anterior + 1);
  }

  async function ejecutar(accion) {
    setOcupado(true);
    setError(null);
    setGuardado(false);

    try {
      await accion();
    } catch (fallo) {
      setError(fallo.codigo || "error");
      if (fallo.codigo === "sesion_requerida") setPanel({ usuario: null });
    } finally {
      setOcupado(false);
    }
  }

  function iniciar(evento) {
    evento.preventDefault();
    const formulario = new FormData(evento.currentTarget);

    return ejecutar(async () => {
      await ahorrosApi.iniciar({
        email: formulario.get("email"),
        password: formulario.get("password"),
      });
      recargar();
    });
  }

  function salir() {
    return ejecutar(async () => {
      await ahorrosApi.salir();
      intento.current = null;
      setPanel({ usuario: null });
    });
  }

  function crear(evento) {
    evento.preventDefault();
    const formulario = new FormData(evento.currentTarget);
    const datos = {
      nombre: formulario.get("nombre").trim(),
      monto_objetivo: formulario.get("monto_objetivo") || null,
      fecha_objetivo: formulario.get("fecha_objetivo") || null,
      saldo_inicial: formulario.get("saldo_inicial") || "0",
    };

    return ejecutar(async () => {
      const firma = JSON.stringify(datos);
      if (intento.current?.firma !== firma) {
        intento.current = { firma, clave: crypto.randomUUID() };
      }

      await ahorrosApi.crear(datos, intento.current.clave);
      intento.current = null;
      setGuardado(true);
      recargar();
    });
  }

  const codigoError = error || panel?.error;

  return (
    <section
      className={styles["jlc-ahorros"]}
      aria-labelledby="jlc-ahorros-title"
    >
      <header className={styles["jlc-ahorros__cabecera"]}>
        <h1 id="jlc-ahorros-title">{t("title")}</h1>
        {panel?.usuario && (
          <button type="button" onClick={salir} disabled={ocupado}>
            {t("logout")}
          </button>
        )}
      </header>

      {codigoError && (
        <p className={styles["jlc-ahorros__error"]} role="alert">
          {t(`errors.${codigoError}`, { defaultValue: t("error") })}
        </p>
      )}
      {guardado && <p role="status">{t("created")}</p>}
      {!panel && <p role="status">{t("loading")}</p>}
      {panel?.error && (
        <button type="button" onClick={recargar}>
          {t("retry")}
        </button>
      )}

      {panel && panel.usuario === null && (
        <form className={styles["jlc-ahorros__panel"]} onSubmit={iniciar}>
          <h2>{t("login")}</h2>
          <fieldset disabled={ocupado}>
            <label>
              {t("email")}
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
              />
            </label>
            <label>
              {t("password")}
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            <button type="submit">{t(ocupado ? "loading" : "login")}</button>
          </fieldset>
        </form>
      )}

      {panel?.usuario && (
        <>
          <div className={styles["jlc-ahorros__panel"]}>
            <h2>{t("total")}</h2>
            <strong className={styles["jlc-ahorros__saldo"]}>
              {dinero(panel.saldo_total)}
            </strong>
          </div>

          {panel.ahorros.length === 0 && <p>{t("empty")}</p>}
          {panel.ahorros.length > 0 && (
            <ul className={styles["jlc-ahorros__lista"]}>
              {panel.ahorros.map((ahorro) => (
                <li className={styles["jlc-ahorros__panel"]} key={ahorro.id}>
                  <h2>{ahorro.nombre}</h2>
                  <p>
                    {t("balance")} <strong>{dinero(ahorro.saldo)}</strong>
                  </p>
                  {ahorro.monto_objetivo !== null && (
                    <p>
                      {t("goal")} {dinero(ahorro.monto_objetivo)}
                    </p>
                  )}
                  {ahorro.fecha_objetivo && (
                    <p>
                      {t("goalDate")}{" "}
                      <time dateTime={ahorro.fecha_objetivo}>
                        {ahorro.fecha_objetivo}
                      </time>
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}

          <form className={styles["jlc-ahorros__panel"]} onSubmit={crear}>
            <h2>{t("new")}</h2>
            <fieldset disabled={ocupado}>
              <label>
                {t("name")}
                <input name="nombre" maxLength={120} required />
              </label>
              <label>
                {t("target")}
                <input
                  name="monto_objetivo"
                  inputMode="numeric"
                  pattern="[0-9]+"
                  maxLength={19}
                />
              </label>
              <label>
                {t("date")}
                <input
                  name="fecha_objetivo"
                  type="date"
                  min="1000-01-01"
                  max="9999-12-31"
                />
              </label>
              <label>
                {t("initial")}
                <input
                  name="saldo_inicial"
                  inputMode="numeric"
                  pattern="[0-9]+"
                  maxLength={19}
                />
              </label>
              <button type="submit">{t(ocupado ? "saving" : "create")}</button>
            </fieldset>
          </form>
        </>
      )}
    </section>
  );
}
