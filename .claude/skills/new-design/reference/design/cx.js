/** Une clases condicionales: cx("a", cond && "b") */
export function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}

/** Resorte corto usado en todo el diseño (ver guía §7). */
export const spring = { type: "spring", bounce: 0.12, duration: 0.4 };
