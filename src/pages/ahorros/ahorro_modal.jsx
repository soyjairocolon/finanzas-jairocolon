import React, { useId, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import styles from "./ahorros_page.module.css";

export default function AhorroModal({
  titulo,
  detalle,
  etiquetaCerrar,
  ocupado = false,
  onCerrar,
  children,
}) {
  const id = useId();
  const dialogo = useRef(null);
  const superficie = useRef(null);
  const botonCerrar = useRef(null);
  const desdeFondo = useRef(false);

  useLayoutEffect(() => {
    const elemento = dialogo.current;
    elemento.showModal();

    const destino =
      elemento.querySelector("[data-foco-inicial], input") ||
      botonCerrar.current;
    destino.focus({ preventScroll: true });

    const animaciones = gsap.matchMedia();
    animaciones.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(superficie.current, {
        opacity: 0,
        y: 14,
        scale: 0.985,
        duration: 0.24,
        ease: "power2.out",
        clearProps: "opacity,transform",
      });
    });

    return () => {
      animaciones.revert();
      elemento.close();
    };
  }, []);

  function cerrar() {
    if (!ocupado) onCerrar();
  }

  return (
    <dialog
      ref={dialogo}
      className={styles["jlc-ahorros__modal"]}
      aria-labelledby={id}
      aria-describedby={detalle ? `${id}-detalle` : undefined}
      onCancel={(evento) => {
        evento.preventDefault();
        cerrar();
      }}
      onPointerDown={(evento) => {
        desdeFondo.current = evento.target === evento.currentTarget;
      }}
      onClick={(evento) => {
        if (desdeFondo.current && evento.target === evento.currentTarget) {
          cerrar();
        }
        desdeFondo.current = false;
      }}
    >
      <div ref={superficie} className={styles["jlc-ahorros__modal-contenido"]}>
        <header className={styles["jlc-ahorros__modal-cabecera"]}>
          <div>
            <h2 id={id}>{titulo}</h2>
            {detalle && <p id={`${id}-detalle`}>{detalle}</p>}
          </div>
          <button
            ref={botonCerrar}
            className={styles["jlc-ahorros__cerrar-modal"]}
            type="button"
            aria-label={etiquetaCerrar}
            disabled={ocupado}
            onClick={cerrar}
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
