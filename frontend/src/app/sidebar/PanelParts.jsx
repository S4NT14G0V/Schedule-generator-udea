/*
 * Piezas de los paneles de opciones y perfil, para que todos midan igual:
 * - Cuerpo del panel: secciones separadas 24 px (`PanelBody`). Compacto a propósito: los
 *   paneles deben caber en pantallas bajas (laptops de 768 px, móviles).
 * - Sección: título en mayúsculas pequeñas a 8 px del contenido; controles a 16 px.
 * - Ayuda (`Hint`): texto pequeño pegado (8 px) al control que explica.
 * - Controles de opción: mismo alto que SegmentedControl md (2rem + 6 px) y 14 px de letra.
 *   Los Select miden 44 px porque son campos de formulario.
 * - Todo el texto suelto lleva la misma sangría (px-1) que las etiquetas de los Select.
 */
import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MorphSettledGate, cx } from "@/design";

export function PanelBody({ children }) {
  return <MorphSettledGate className="flex flex-col gap-6 pt-1">{children}</MorphSettledGate>;
}

export function Section({ title, aside, children }) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between px-1">
        <h3 className="text-[12px] font-medium uppercase tracking-wide text-text-muted">
          {title}
        </h3>
        {aside}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

export function Hint({ children }) {
  return <p className="-mt-2 px-1 text-xs text-text-muted">{children}</p>;
}

/** Pastilla que se activa y desactiva (varias a la vez). Hover instantáneo. */
export function Chip({ selected, onClick, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cx(
        "h-[calc(2rem+6px)] rounded-full text-[14px] font-medium",
        selected
          ? "bg-brand text-on-brand"
          : "bg-surface-muted text-text-secondary hover:bg-hover hover:text-foreground",
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * Contenedor que anima su alto cuando cambia lo que tiene dentro (ej. al cambiar de pestaña).
 * El panel que lo contiene crece o se encoge con él, sin saltos.
 * La primera medición se aplica sin animación: si no, al abrir el panel el contenido crecía
 * desde casi cero y el panel aparecía a medias.
 */
export function AutoHeight({ className, children }) {
  const inner = useRef(null);
  const [size, setSize] = useState({ height: "auto", animate: false });
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return undefined;
    let first = true;
    const ro = new ResizeObserver(() => {
      setSize({ height: el.offsetHeight, animate: !first });
      first = false;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <motion.div
      initial={false}
      animate={{ height: size.height }}
      transition={
        size.animate ? { type: "spring", bounce: 0.1, duration: 0.42 } : { duration: 0 }
      }
      className={cx("-mx-1 overflow-hidden px-1", className)}
    >
      <div ref={inner}>{children}</div>
    </motion.div>
  );
}
