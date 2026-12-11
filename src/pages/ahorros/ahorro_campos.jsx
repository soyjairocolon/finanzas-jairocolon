import React from "react";

export function leerDatosAhorro(formulario) {
  return {
    nombre: formulario.get("nombre").trim(),
    monto_objetivo: formulario.get("monto_objetivo") || null,
    fecha_objetivo: formulario.get("fecha_objetivo") || null,
  };
}

export function CampoMonto({
  t,
  etiqueta,
  nombre,
  valor = "",
  requerido = false,
}) {
  return (
    <label>
      {t(etiqueta)}
      <input
        name={nombre}
        inputMode="numeric"
        pattern="[0-9]+"
        maxLength={19}
        defaultValue={valor}
        required={requerido}
      />
    </label>
  );
}

export function CamposAhorro({ t, ahorro = {} }) {
  return (
    <>
      <label>
        {t("name")}
        <input
          name="nombre"
          maxLength={120}
          required
          defaultValue={ahorro.nombre || ""}
        />
      </label>
      <CampoMonto
        t={t}
        etiqueta="target"
        nombre="monto_objetivo"
        valor={ahorro.monto_objetivo ?? ""}
      />
      <label>
        {t("date")}
        <input
          name="fecha_objetivo"
          type="date"
          min="1000-01-01"
          max="9999-12-31"
          defaultValue={ahorro.fecha_objetivo ?? ""}
        />
      </label>
    </>
  );
}
