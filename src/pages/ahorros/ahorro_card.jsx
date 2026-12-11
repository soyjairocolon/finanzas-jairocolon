import React, { useRef, useState } from "react";
import { ahorrosApi } from "../../features/ahorros/ahorros_api.js";
import { CampoMonto, CamposAhorro, leerDatosAhorro } from "./ahorro_campos.jsx";
import AhorroModal from "./ahorro_modal.jsx";
import styles from "./ahorros_page.module.css";

const fechaBogota = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Bogota",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const formatos = Object.fromEntries(
  ["es", "en"].map((idioma) => [
    idioma,
    {
      fecha: new Intl.DateTimeFormat(`${idioma}-CO`, {
        dateStyle: "medium",
        timeZone: "UTC",
      }),
      porcentaje: new Intl.NumberFormat(`${idioma}-CO`, {
        style: "percent",
        maximumFractionDigits: 1,
      }),
    },
  ]),
);

const titulos = {
  aporte: "addDeposit",
  retiro: "addWithdrawal",
  historial: "history",
  editar: "edit",
  eliminar: "delete",
};

export default function AhorroCard({
  ahorro,
  dinero,
  idioma,
  t,
  onCambiar,
  onSesionCaducada,
}) {
  const [modo, setModo] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState(null);
  const [movimientos, setMovimientos] = useState(null);
  const intento = useRef(null);
  const botonEliminar = useRef(null);
  const esFormulario =
    modo === "aporte" || modo === "retiro" || modo === "editar";
  const formato = formatos[idioma] || formatos.es;
  const meta = BigInt(ahorro.monto_objetivo ?? 0);
  const saldo = BigInt(ahorro.saldo);
  const progreso =
    meta > 0n ? (saldo >= meta ? 1000 : Number((saldo * 1000n) / meta)) : 0;
  const porcentaje = formato.porcentaje.format(progreso / 1000);

  function seleccionar(nuevoModo) {
    setError(null);
    setModo(nuevoModo);
  }

  async function ejecutar(accion) {
    setOcupado(true);
    setError(null);

    try {
      await accion();
    } catch (fallo) {
      if (fallo.codigo === "sesion_requerida") onSesionCaducada();
      else setError(fallo.codigo || "error");
    } finally {
      setOcupado(false);
    }
  }

  function abrirHistorial() {
    seleccionar("historial");
    setMovimientos(null);

    return ejecutar(async () => {
      const respuesta = await ahorrosApi.movimientos(ahorro.id);
      setMovimientos(respuesta.movimientos);
    });
  }

  function confirmarCambio(mensaje, focoEliminado) {
    seleccionar(null);
    onCambiar(mensaje, focoEliminado);
  }

  function guardar(evento) {
    evento.preventDefault();
    const formulario = new FormData(evento.currentTarget);

    return ejecutar(async () => {
      if (modo === "editar") {
        await ahorrosApi.editar(ahorro.id, leerDatosAhorro(formulario));
        confirmarCambio("updated");
        return;
      }

      const datos = {
        tipo: modo,
        monto: formulario.get("monto"),
        fecha: formulario.get("fecha"),
        nota: formulario.get("nota").trim() || null,
      };
      const firma = JSON.stringify(datos);

      if (intento.current?.firma !== firma) {
        intento.current = { firma, clave: crypto.randomUUID() };
      }

      await ahorrosApi.registrarMovimiento(
        ahorro.id,
        datos,
        intento.current.clave,
      );
      intento.current = null;
      confirmarCambio(
        datos.tipo === "aporte" ? "depositSaved" : "withdrawalSaved",
      );
    });
  }

  function eliminar() {
    return ejecutar(async () => {
      await ahorrosApi.eliminar(ahorro.id);
      confirmarCambio("deleted", botonEliminar.current);
    });
  }

  return (
    <li className={styles["jlc-ahorros__tarjeta"]} data-entrada>
      <h2>{ahorro.nombre}</h2>
      <div className={styles["jlc-ahorros__datos"]}>
        <div className={styles["jlc-ahorros__saldo"]}>
          <span>{t("balance")}</span>
          <strong>{dinero(ahorro.saldo)}</strong>
        </div>

        {ahorro.monto_objetivo !== null && (
          <div className={styles["jlc-ahorros__meta"]}>
            <div>
              <span>
                {t("goal")} <strong>{dinero(ahorro.monto_objetivo)}</strong>
              </span>
              {meta > 0n && <span>{porcentaje}</span>}
            </div>
            {meta > 0n && (
              <progress
                max={1000}
                value={progreso}
                aria-label={t("progress")}
                aria-valuetext={porcentaje}
              />
            )}
          </div>
        )}

        {ahorro.fecha_objetivo && (
          <p className={styles["jlc-ahorros__fecha"]}>
            {t("goalDate")}{" "}
            <time dateTime={ahorro.fecha_objetivo}>
              {formato.fecha.format(new Date(ahorro.fecha_objetivo))}
            </time>
          </p>
        )}
      </div>

      <div className={styles["jlc-ahorros__acciones-tarjeta"]}>
        <button
          type="button"
          aria-haspopup="dialog"
          disabled={ocupado}
          onClick={() => seleccionar("aporte")}
        >
          <span aria-hidden="true">+</span> {t("addDeposit")}
        </button>

        <div className={styles["jlc-ahorros__otras-acciones"]}>
          <button
            className={styles["jlc-ahorros__secundario"]}
            type="button"
            aria-haspopup="dialog"
            disabled={ocupado}
            onClick={() => seleccionar("retiro")}
          >
            {t("addWithdrawal")}
          </button>
          <button
            className={styles["jlc-ahorros__secundario"]}
            type="button"
            aria-haspopup="dialog"
            disabled={ocupado}
            onClick={abrirHistorial}
          >
            {t("history")}
          </button>
          <button
            className={styles["jlc-ahorros__secundario"]}
            type="button"
            aria-haspopup="dialog"
            disabled={ocupado}
            onClick={() => seleccionar("editar")}
          >
            {t("edit")}
          </button>
          <button
            ref={botonEliminar}
            className={styles["jlc-ahorros__peligro"]}
            type="button"
            aria-haspopup="dialog"
            disabled={ocupado}
            onClick={() => seleccionar("eliminar")}
          >
            {t("delete")}
          </button>
        </div>
      </div>

      {modo && (
        <AhorroModal
          titulo={t(titulos[modo])}
          detalle={ahorro.nombre}
          etiquetaCerrar={t("close")}
          ocupado={ocupado && modo !== "historial"}
          onCerrar={() => seleccionar(null)}
        >
          {error && (
            <p className={styles["jlc-ahorros__error"]} role="alert">
              {t(`errors.${error}`, { defaultValue: t("error") })}
            </p>
          )}

          {esFormulario && (
            <form onSubmit={guardar}>
              <fieldset disabled={ocupado}>
                {modo === "editar" ? (
                  <CamposAhorro t={t} ahorro={ahorro} />
                ) : (
                  <>
                    <CampoMonto
                      t={t}
                      etiqueta="amount"
                      nombre="monto"
                      requerido
                    />
                    <label>
                      {t("movementDate")}
                      <input
                        name="fecha"
                        type="date"
                        min="1000-01-01"
                        max="9999-12-31"
                        defaultValue={fechaBogota.format(new Date())}
                        required
                      />
                    </label>
                    <label>
                      {t("note")}
                      <input name="nota" maxLength={255} />
                    </label>
                  </>
                )}

                <div className={styles["jlc-ahorros__acciones-modal"]}>
                  <button
                    className={styles["jlc-ahorros__secundario"]}
                    type="button"
                    onClick={() => seleccionar(null)}
                  >
                    {t("cancel")}
                  </button>
                  <button type="submit">
                    {t(ocupado ? "saving" : "save")}
                  </button>
                </div>
              </fieldset>
            </form>
          )}

          {modo === "eliminar" && (
            <>
              <p>{t("confirmDelete", { amount: dinero(ahorro.saldo) })}</p>
              <div className={styles["jlc-ahorros__acciones-modal"]}>
                <button
                  data-foco-inicial
                  className={styles["jlc-ahorros__secundario"]}
                  type="button"
                  disabled={ocupado}
                  onClick={() => seleccionar(null)}
                >
                  {t("cancel")}
                </button>
                <button
                  className={styles["jlc-ahorros__confirmar-peligro"]}
                  type="button"
                  disabled={ocupado}
                  onClick={eliminar}
                >
                  {t("confirm")}
                </button>
              </div>
            </>
          )}

          {modo === "historial" && (
            <>
              {ocupado && <p role="status">{t("loading")}</p>}
              {movimientos?.length === 0 && <p>{t("noMovements")}</p>}
              {!!movimientos?.length && (
                <ul className={styles["jlc-ahorros__movimientos"]}>
                  {movimientos.map((movimiento) => (
                    <li key={movimiento.id}>
                      <div>
                        <strong>
                          {t(
                            movimiento.tipo === "aporte"
                              ? "deposit"
                              : "withdrawal",
                          )}
                        </strong>
                        <strong>
                          {dinero(
                            movimiento.tipo === "aporte"
                              ? movimiento.monto
                              : `-${movimiento.monto}`,
                          )}
                        </strong>
                      </div>
                      <time dateTime={movimiento.fecha}>
                        {formato.fecha.format(new Date(movimiento.fecha))}
                      </time>
                      {movimiento.nota && <p>{movimiento.nota}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </AhorroModal>
      )}
    </li>
  );
}
