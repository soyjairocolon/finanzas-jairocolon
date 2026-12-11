import React, { useRef, useState } from "react";
import { ahorrosApi } from "../../features/ahorros/ahorros_api.js";
import { CampoMonto, CamposAhorro, leerDatosAhorro } from "./ahorro_campos.jsx";
import styles from "./ahorros_page.module.css";

const fechaBogota = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Bogota",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export default function AhorroCard({
  ahorro,
  dinero,
  t,
  onCambiar,
  onSesionCaducada,
}) {
  const [modo, setModo] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState(null);
  const [movimientos, setMovimientos] = useState(null);
  const intento = useRef(null);
  const esMovimiento = modo === "aporte" || modo === "retiro";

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

  function guardar(evento) {
    evento.preventDefault();
    const formulario = new FormData(evento.currentTarget);

    return ejecutar(async () => {
      if (modo === "editar") {
        await ahorrosApi.editar(ahorro.id, leerDatosAhorro(formulario));
        onCambiar("updated");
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
      onCambiar(datos.tipo === "aporte" ? "depositSaved" : "withdrawalSaved");
    });
  }

  function eliminar() {
    return ejecutar(async () => {
      await ahorrosApi.eliminar(ahorro.id);
      onCambiar("deleted");
    });
  }

  return (
    <li className={styles["jlc-ahorros__panel"]}>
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
          <time dateTime={ahorro.fecha_objetivo}>{ahorro.fecha_objetivo}</time>
        </p>
      )}

      <div className={styles["jlc-ahorros__acciones"]}>
        <button
          type="button"
          disabled={ocupado}
          onClick={() => seleccionar("aporte")}
        >
          {t("addDeposit")}
        </button>
        <button
          className={styles["jlc-ahorros__secundario"]}
          type="button"
          disabled={ocupado}
          onClick={() => seleccionar("retiro")}
        >
          {t("addWithdrawal")}
        </button>
        <button
          className={styles["jlc-ahorros__secundario"]}
          type="button"
          disabled={ocupado}
          onClick={abrirHistorial}
        >
          {t("history")}
        </button>
        <button
          className={styles["jlc-ahorros__secundario"]}
          type="button"
          disabled={ocupado}
          onClick={() => seleccionar("editar")}
        >
          {t("edit")}
        </button>
        <button
          className={styles["jlc-ahorros__peligro"]}
          type="button"
          disabled={ocupado}
          onClick={() => seleccionar("eliminar")}
        >
          {t("delete")}
        </button>
      </div>

      {error && (
        <p className={styles["jlc-ahorros__error"]} role="alert">
          {t(`errors.${error}`, { defaultValue: t("error") })}
        </p>
      )}

      {(esMovimiento || modo === "editar") && (
        <form
          className={styles["jlc-ahorros__detalle"]}
          key={modo}
          onSubmit={guardar}
        >
          <h3>
            {t(
              modo === "editar"
                ? "edit"
                : modo === "aporte"
                  ? "addDeposit"
                  : "addWithdrawal",
            )}
          </h3>
          <fieldset disabled={ocupado}>
            {modo === "editar" ? (
              <CamposAhorro t={t} ahorro={ahorro} />
            ) : (
              <>
                <CampoMonto t={t} etiqueta="amount" nombre="monto" requerido />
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
            <div className={styles["jlc-ahorros__acciones"]}>
              <button type="submit">{t(ocupado ? "saving" : "save")}</button>
              <button
                className={styles["jlc-ahorros__secundario"]}
                type="button"
                onClick={() => seleccionar(null)}
              >
                {t("cancel")}
              </button>
            </div>
          </fieldset>
        </form>
      )}

      {modo === "eliminar" && (
        <div className={styles["jlc-ahorros__detalle"]}>
          <h3>{t("delete")}</h3>
          <p>{t("confirmDelete", { amount: dinero(ahorro.saldo) })}</p>
          <div className={styles["jlc-ahorros__acciones"]}>
            <button
              className={styles["jlc-ahorros__peligro"]}
              type="button"
              disabled={ocupado}
              onClick={eliminar}
            >
              {t("confirm")}
            </button>
            <button
              className={styles["jlc-ahorros__secundario"]}
              type="button"
              disabled={ocupado}
              onClick={() => seleccionar(null)}
            >
              {t("cancel")}
            </button>
          </div>
        </div>
      )}

      {modo === "historial" && (
        <div className={styles["jlc-ahorros__detalle"]}>
          <h3>{t("history")}</h3>
          {ocupado && <p role="status">{t("loading")}</p>}
          {movimientos?.length === 0 && <p>{t("noMovements")}</p>}
          {!!movimientos?.length && (
            <ul className={styles["jlc-ahorros__movimientos"]}>
              {movimientos.map((movimiento) => (
                <li key={movimiento.id}>
                  <div className={styles["jlc-ahorros__cabecera"]}>
                    <strong>
                      {t(
                        movimiento.tipo === "aporte" ? "deposit" : "withdrawal",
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
                  <time dateTime={movimiento.fecha}>{movimiento.fecha}</time>
                  {movimiento.nota && <p>{movimiento.nota}</p>}
                </li>
              ))}
            </ul>
          )}
          <button
            className={styles["jlc-ahorros__secundario"]}
            type="button"
            disabled={ocupado}
            onClick={() => seleccionar(null)}
          >
            {t("close")}
          </button>
        </div>
      )}
    </li>
  );
}
