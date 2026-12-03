/* Colores de acento (colores del sistema de Apple, claro / oscuro). Como los de las
 * materias, son los únicos hex fuera de design.css. "blue" es el acento por defecto. */
export const ACCENTS = [
  { value: "blue", label: "Azul", light: "#0071e3", dark: "#2997ff" },
  { value: "purple", label: "Morado", light: "#8e44d6", dark: "#bf5af2" },
  { value: "pink", label: "Rosa", light: "#e3245a", dark: "#ff375f" },
  { value: "orange", label: "Naranja", light: "#e07800", dark: "#ff9f0a" },
  { value: "green", label: "Verde", light: "#248a3d", dark: "#30d158" },
  { value: "graphite", label: "Grafito", light: "#6e6e73", dark: "#98989d" },
];

/**
 * Pone el acento en <html> como variables (--brand y --brand-hover). El estilo en línea
 * gana a los bloques :root y .dark de design.css, así que hay que volver a aplicarlo al
 * cambiar de tema. "blue" quita la sobrescritura y deja los tokens originales.
 */
export function applyAccent(value, dark) {
  const root = document.documentElement.style;
  const accent = ACCENTS.find((a) => a.value === value);
  if (!accent || accent.value === "blue") {
    root.removeProperty("--brand");
    root.removeProperty("--brand-hover");
    return;
  }
  const color = dark ? accent.dark : accent.light;
  root.setProperty("--brand", color);
  root.setProperty("--brand-hover", color);
}
