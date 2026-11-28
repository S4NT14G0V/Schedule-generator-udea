import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cx } from "../cx.js";
import { IconCheck } from "../icons.jsx";
import { subjectColor } from "./colors.js";

/**
 * Fila de materia seleccionable. Sin bordes: la jerarquía la da el texto.
 * materia: { codigo, nombre, grupos: [{ cupoDisponible }] }
 */
function SubjectRowComponent({ materia, selected, onToggle }) {
  const grupos = materia.grupos || [];
  const conCupo = grupos.filter((g) => g.cupoDisponible > 0).length;
  const disabled = conCupo === 0;
  const color = subjectColor(materia.codigo);

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      disabled={disabled}
      onClick={() => onToggle?.(materia.codigo)}
      className={cx(
        "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left",
        selected ? "bg-brand-subtle" : "hover:bg-hover",
        disabled && "cursor-not-allowed opacity-45",
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          "relative flex size-[22px] shrink-0 items-center justify-center rounded-full transition-colors duration-150",
          selected ? "bg-brand" : "shadow-[inset_0_0_0_1.5px_var(--border)]",
        )}
      >
        <AnimatePresence initial={false}>
          {selected && (
            <motion.span
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.15 }}
              className="text-on-brand"
            >
              <IconCheck className="size-3.5" strokeWidth="2.75" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] text-foreground">{materia.nombre}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-text-muted tabular-nums">
          <span className="size-1.5 rounded-full" style={{ background: color }} />
          {materia.codigo}
          <span aria-hidden="true">·</span>
          {disabled ? "Sin cupos" : `${conCupo} ${conCupo === 1 ? "grupo" : "grupos"} con cupo`}
        </span>
      </span>
    </button>
  );
}

export const SubjectRow = memo(SubjectRowComponent);
export default SubjectRow;
