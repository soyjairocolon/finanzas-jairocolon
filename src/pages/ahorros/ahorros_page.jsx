import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useTranslation } from "react-i18next";
import { ahorrosApi } from "../../features/ahorros/ahorros_api.js";
import { formatearCOP } from "../../shared/formato.js";
import { CampoMonto, CamposAhorro, leerDatosAhorro } from "./ahorro_campos.jsx";
import AhorroCard from "./ahorro_card.jsx";
import AhorroModal from "./ahorro_modal.jsx";
import AhorrosSkeleton from "./ahorros_skeleton.jsx";
import styles from "./ahorros_page.module.css";

export default function AhorrosPage() {
  const { t, i18n } = useTranslation("site", { keyPrefix: "ahorros" });
  const [panel, setPanel] = useState(null);
  const [revision, setRevision] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState(null);
  const [errorCreacion, setErrorCreacion] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [modalNuevo, setModalNuevo] = useState(false);
  const intento = useRef(null);
  const carga = useRef(null);
  const titulo = useRef(null);
  const focoPendiente = useRef(null);
  const contenido = useRef(null);
  const usuarioId = panel?.usuario?.id;
  const idioma = i18n.resolvedLanguage;
  const dinero = (valor) => formatearCOP(BigInt(valor), idioma);

  useEffect(() => {
    const controlador = new AbortController();
    const { signal } = controlador;
    carga.current = controlador;

    async function cargar() {
      try {
        const { usuario } = await ahorrosApi.sesion(signal);
        const listado = await ahorrosApi.listar(signal);
        if (!signal.aborted) setPanel({ usuario, ...listado });
      } catch (fallo) {
        if (signal.aborted) return;
        if (fallo.codigo === "sesion_requerida") {
          limpiarSesion();
        } else {
          setPanel((actual) => ({ ...actual, error: fallo.codigo || "error" }));
        }
      }
    }

    cargar();
    return () => controlador.abort();
  }, [revision]);

  useLayoutEffect(() => {
    if (!usuarioId) return;

    const animaciones = gsap.matchMedia();
    animaciones.add("(prefers-reduced-motion: no-preference)", () => {
      const elementos = contenido.current.querySelectorAll("[data-entrada]");
      gsap.from(Array.from(elementos).slice(0, 8), {
        opacity: 0,
        y: 12,
        duration: 0.32,
        stagger: 0.045,
        ease: "power2.out",
        clearProps: "opacity,transform",
      });
    });

    return () => animaciones.revert();
  }, [usuarioId]);

  useLayoutEffect(() => {
    const elemento = focoPendiente.current;
    if (elemento && !elemento.isConnected) {
      focoPendiente.current = null;
      if (document.activeElement === document.body) {
        titulo.current?.focus({ preventScroll: true });
      }
    }
  }, [panel?.ahorros]);

  function recargar() {
    carga.current?.abort();
    setRevision((anterior) => anterior + 1);
  }

  function registrarCambio(mensaje, focoEliminado) {
    if (focoEliminado) focoPendiente.current = focoEliminado;
    setError(null);
    setAviso(mensaje);
    recargar();
  }

  function limpiarSesion() {
    carga.current?.abort();
    intento.current = null;
    setAviso(null);
    setErrorCreacion(null);
    setModalNuevo(false);
    setPanel({ usuario: null });
  }

  function caducarSesion() {
    limpiarSesion();
    setError("sesion_requerida");
  }

  async function ejecutar(accion, registrarError = setError) {
    setOcupado(true);
    setError(null);
    setAviso(null);

    try {
      await accion();
    } catch (fallo) {
      if (fallo.codigo === "sesion_requerida") caducarSesion();
      else registrarError(fallo.codigo || "error");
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
      setPanel(null);
      recargar();
    });
  }

  function salir() {
    return ejecutar(async () => {
      await ahorrosApi.salir();
      limpiarSesion();
    });
  }

  function crear(evento) {
    evento.preventDefault();
    const elemento = evento.currentTarget;
    const formulario = new FormData(elemento);
    const datos = {
      ...leerDatosAhorro(formulario),
      saldo_inicial: formulario.get("saldo_inicial") || "0",
    };

    setErrorCreacion(null);
    return ejecutar(async () => {
      const firma = JSON.stringify(datos);
      if (intento.current?.firma !== firma) {
        intento.current = { firma, clave: crypto.randomUUID() };
      }

      await ahorrosApi.crear(datos, intento.current.clave);
      intento.current = null;
      elemento.reset();
      setModalNuevo(false);
      registrarCambio("created");
    }, setErrorCreacion);
  }

  function alternarModalNuevo(abierto) {
    setErrorCreacion(null);
    setModalNuevo(abierto);
  }

  if (!panel) {
    return <AhorrosSkeleton titulo={t("title")} estado={t("loading")} />;
  }

  const codigoError = error || panel?.error;
  const formularioNuevo = (
    <form className={styles["jlc-ahorros__formulario"]} onSubmit={crear}>
      {errorCreacion && (
        <p className={styles["jlc-ahorros__error"]} role="alert">
          {t(`errors.${errorCreacion}`, { defaultValue: t("error") })}
        </p>
      )}
      <fieldset disabled={ocupado}>
        <CamposAhorro t={t} />
        <CampoMonto t={t} etiqueta="initial" nombre="saldo_inicial" />
        <button type="submit" className={styles["jlc-ahorros__crear"]}>
          {t(ocupado ? "saving" : "create")}
        </button>
      </fieldset>
    </form>
  );

  return (
    <section
      className={styles["jlc-ahorros"]}
      aria-labelledby="jlc-ahorros-title"
    >
      <header className={styles["jlc-ahorros__cabecera"]}>
        <h1 id="jlc-ahorros-title" ref={titulo} tabIndex={-1}>
          {t("title")}
        </h1>
        {panel?.usuario && (
          <>
            <div className={styles["jlc-ahorros__resumen"]}>
              <span>{t("total")}</span>
              <strong>{dinero(panel.saldo_total)}</strong>
            </div>
            <button
              className={styles["jlc-ahorros__salir"]}
              type="button"
              onClick={salir}
              disabled={ocupado}
            >
              {t("logout")}
            </button>
            <button
              className={styles["jlc-ahorros__nuevo-movil"]}
              type="button"
              aria-haspopup="dialog"
              disabled={ocupado}
              onClick={() => alternarModalNuevo(true)}
            >
              <span aria-hidden="true">+</span> {t("new")}
            </button>
          </>
        )}
      </header>

      {codigoError && (
        <p className={styles["jlc-ahorros__error"]} role="alert">
          {t(`errors.${codigoError}`, { defaultValue: t("error") })}
        </p>
      )}
      {aviso && (
        <p className={styles["jlc-ahorros__aviso"]} role="status">
          {t(aviso)}
        </p>
      )}
      {panel?.error && (
        <button type="button" onClick={recargar}>
          {t("retry")}
        </button>
      )}

      {panel?.usuario === null && (
        <form className={styles["jlc-ahorros__login"]} onSubmit={iniciar}>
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
          <div ref={contenido} className={styles["jlc-ahorros__distribucion"]}>
            <aside
              className={styles["jlc-ahorros__sidebar"]}
              aria-labelledby="jlc-ahorros-nuevo"
            >
              <div className={styles["jlc-ahorros__panel-nuevo"]} data-entrada>
                <h2 id="jlc-ahorros-nuevo">{t("new")}</h2>
                {formularioNuevo}
              </div>
            </aside>

            {panel.ahorros.length === 0 ? (
              <p className={styles["jlc-ahorros__vacio"]}>{t("empty")}</p>
            ) : (
              <ul className={styles["jlc-ahorros__lista"]}>
                {panel.ahorros.map((ahorro) => (
                  <AhorroCard
                    key={ahorro.id}
                    ahorro={ahorro}
                    dinero={dinero}
                    idioma={idioma}
                    t={t}
                    onCambiar={registrarCambio}
                    onSesionCaducada={caducarSesion}
                  />
                ))}
              </ul>
            )}
          </div>

          {modalNuevo && (
            <AhorroModal
              titulo={t("new")}
              etiquetaCerrar={t("close")}
              ocupado={ocupado}
              onCerrar={() => alternarModalNuevo(false)}
            >
              {formularioNuevo}
            </AhorroModal>
          )}
        </>
      )}
    </section>
  );
}
