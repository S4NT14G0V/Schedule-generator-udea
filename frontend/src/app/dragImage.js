/*
 * Imagen al arrastrar una materia (HTML5). Sin esto, el navegador usa una "foto" de la fila
 * (fondo transparente) y la dibuja muy desvanecida. Esta es una tarjeta compacta y sólida:
 * superficie elevada, sombra, el punto o el cuadro del grupo y el nombre. Pequeña a
 * propósito: Chrome desvanece los bordes de las imágenes de arrastre grandes.
 * Se arma fuera de la pantalla, se entrega a setDragImage y se borra en el siguiente ciclo.
 */
import { subjectColor } from "@/design";

export function setSubjectDragImage(e, materia, chosenGroup) {
  if (!e.dataTransfer?.setDragImage) return;
  const color = subjectColor(materia.codigo);
  const card = document.createElement("div");
  Object.assign(card.style, {
    position: "fixed",
    top: "-1000px",
    left: "-1000px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    maxWidth: "260px",
    padding: "8px 14px 8px 10px",
    borderRadius: "12px",
    background: "var(--surface-raised)",
    color: "var(--foreground)",
    boxShadow: "0 0 0 1px var(--border-subtle), 0 8px 24px rgb(0 0 0 / 0.14)",
    font: "500 14px/1.2 var(--font-apple, system-ui)",
    letterSpacing: "-0.01em",
    whiteSpace: "nowrap",
    pointerEvents: "none",
  });

  const mark = document.createElement("span");
  if (chosenGroup != null) {
    Object.assign(mark.style, {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: "22px",
      height: "22px",
      borderRadius: "6px",
      background: color,
      color: "#fff",
      fontSize: "12px",
      fontWeight: "600",
      flexShrink: "0",
    });
    mark.textContent = String(chosenGroup);
  } else {
    Object.assign(mark.style, {
      width: "8px",
      height: "8px",
      margin: "0 7px",
      borderRadius: "999px",
      background: color,
      flexShrink: "0",
    });
  }

  const name = document.createElement("span");
  Object.assign(name.style, { overflow: "hidden", textOverflow: "ellipsis" });
  name.textContent = materia.nombre;

  card.append(mark, name);
  document.body.append(card);
  // El puntero queda en la esquina izquierda de la tarjeta, como si la tomaras de ahí.
  e.dataTransfer.setDragImage(card, 20, 18);
  setTimeout(() => card.remove(), 0);
}
