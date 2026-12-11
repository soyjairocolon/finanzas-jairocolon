import React from "react";
import styles from "./ahorros_page.module.css";

function Bloque({ ancho = "100%", alto = "0.75rem" }) {
  return (
    <span
      className={styles["jlc-ahorros__skeleton-bloque"]}
      style={{ width: ancho, height: alto }}
    />
  );
}

function TarjetaSkeleton({ anchoTitulo }) {
  return (
    <div className={styles["jlc-ahorros__tarjeta"]}>
      <Bloque ancho={anchoTitulo} alto="1.75rem" />

      <div className={styles["jlc-ahorros__datos"]}>
        <div className={styles["jlc-ahorros__saldo"]}>
          <Bloque ancho="3rem" />
          <Bloque ancho="9rem" alto="2.25rem" />
        </div>
        <div className={styles["jlc-ahorros__meta"]}>
          <div>
            <Bloque ancho="7rem" />
            <Bloque ancho="2rem" />
          </div>
          <Bloque alto="0.375rem" />
        </div>
        <Bloque ancho="9rem" />
      </div>

      <div className={styles["jlc-ahorros__acciones-tarjeta"]}>
        <Bloque alto="2.75rem" />
        <div className={styles["jlc-ahorros__otras-acciones"]}>
          {Array.from({ length: 4 }, (_, indice) => (
            <Bloque key={indice} alto="2.75rem" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AhorrosSkeleton({ titulo, estado }) {
  return (
    <section
      className={styles["jlc-ahorros"]}
      aria-labelledby="jlc-ahorros-title"
    >
      <span className={styles["jlc-ahorros__solo-lectores"]} role="status">
        {estado}
      </span>

      <header className={styles["jlc-ahorros__cabecera"]}>
        <h1 id="jlc-ahorros-title">{titulo}</h1>

        <div className={styles["jlc-ahorros__resumen"]} aria-hidden="true">
          <Bloque ancho="4rem" />
          <Bloque ancho="clamp(5.5rem, 12vw, 10rem)" alto="1.75rem" />
        </div>

        <div
          className={styles["jlc-ahorros__skeleton-salir"]}
          aria-hidden="true"
        >
          <Bloque ancho="7rem" alto="2.75rem" />
        </div>

        <div
          className={styles["jlc-ahorros__skeleton-nuevo"]}
          aria-hidden="true"
        >
          <Bloque ancho="8.25rem" alto="2.75rem" />
        </div>
      </header>

      <div className={styles["jlc-ahorros__distribucion"]} aria-hidden="true">
        <div className={styles["jlc-ahorros__sidebar"]}>
          <div className={styles["jlc-ahorros__panel-nuevo"]}>
            <Bloque ancho="7.5rem" alto="1.5rem" />
            <div className={styles["jlc-ahorros__formulario"]}>
              {["65%", "55%", "70%", "75%"].map((ancho) => (
                <div
                  key={ancho}
                  className={styles["jlc-ahorros__skeleton-campo"]}
                >
                  <Bloque ancho={ancho} alto="0.875rem" />
                  <Bloque alto="2.75rem" />
                </div>
              ))}
              <Bloque alto="2.75rem" />
            </div>
          </div>
        </div>

        <div className={styles["jlc-ahorros__lista"]}>
          <TarjetaSkeleton anchoTitulo="55%" />
          <TarjetaSkeleton anchoTitulo="70%" />
        </div>
      </div>
    </section>
  );
}
