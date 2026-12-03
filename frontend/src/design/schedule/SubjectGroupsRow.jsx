import { memo, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cx } from "../cx.js";
import { IconCheck, IconChevronDown } from "../icons.jsx";
import { subjectColor } from "./colors.js";

/**
 * Opción de grupo dentro de una materia (modo manual).
 * status: "selected" | "available" | "conflict" | "full" | "unscheduled" (sin día ni hora)
 */
export function GroupOption({ grupo, summary, status, reason, onChoose, onPreview }) {
  const disabled = status === "conflict" || status === "full" || status === "unscheduled";
  const selected = status === "selected";
  const previewing = useRef(false);
  const startPreview = () => {
    if (disabled || selected || previewing.current) return;
    previewing.current = true;
    onPreview?.(grupo);
  };
  const stopPreview = () => {
    previewing.current = false;
    onPreview?.(null);
  };
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && onChoose?.(grupo)}
      // Vista previa solo con movimiento real del cursor (no con onPointerEnter): al abrir el
      // popover, el panel crece bajo el cursor quieto y el navegador daba un "enter" falso.
      onPointerMove={startPreview}
      onPointerLeave={stopPreview}
      // Con foco, solo si es de teclado.
      onFocus={(e) => e.target.matches?.(":focus-visible") && startPreview()}
      onBlur={stopPreview}
      className={cx(
        "flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left",
        selected ? "bg-brand-subtle" : !disabled && "hover:bg-hover",
        disabled && "cursor-not-allowed",
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          "mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full",
          selected ? "bg-brand text-on-brand" : "shadow-[inset_0_0_0_1.5px_var(--border)]",
        )}
      >
        {selected && <IconCheck className="size-3" strokeWidth="3" />}
      </span>
      <span className={cx("min-w-0 flex-1", disabled && "opacity-45")}>
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-[14px] font-medium text-foreground">Grupo {grupo.numero}</span>
          <span className="shrink-0 text-[11px] text-text-muted tabular-nums">
            {grupo.cupoDisponible > 0 ? `${grupo.cupoDisponible} cupos` : "Sin cupos"}
          </span>
        </span>
        <span className="mt-0.5 block text-xs text-text-secondary tabular-nums">{summary}</span>
        <span className="block truncate text-xs text-text-muted">
          {status === "conflict" ? `Choca con ${reason}` : grupo.profesor || "Docente por asignar"}
        </span>
      </span>
    </button>
  );
}

/**
 * Fila de materia para el modo manual: se despliega para elegir grupo
 * y se puede arrastrar hasta la semana.
 */
function SubjectGroupsRowComponent({
  materia,
  expanded,
  onExpand,
  chosenGroup,
  draggable = false,
  onDragStart,
  onDragEnd,
  children,
}) {
  const color = subjectColor(materia.codigo);
  const total = (materia.grupos || []).length;
  return (
    <div className={cx("rounded-xl transition-colors", expanded && "bg-surface-muted")}>
      <button
        type="button"
        aria-expanded={expanded}
        draggable={draggable}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onClick={() => onExpand?.(materia.codigo)}
        className={cx(
          "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left",
          !expanded && "hover:bg-hover",
          draggable && "active:cursor-grabbing",
        )}
      >
        <span
          aria-hidden="true"
          className="size-[10px] shrink-0 rounded-full"
          style={{ background: color, opacity: chosenGroup != null ? 1 : 0.35 }}
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] text-foreground">{materia.nombre}</span>
          <span className="mt-0.5 block text-xs text-text-muted tabular-nums">
            {materia.codigo} ·{" "}
            {chosenGroup != null ? (
              <span className="font-medium text-brand">Grupo {chosenGroup}</span>
            ) : (
              `${total} ${total === 1 ? "grupo" : "grupos"}`
            )}
          </span>
        </span>
        <IconChevronDown
          className={cx(
            "size-4 shrink-0 text-text-muted transition-transform duration-200",
            expanded && "rotate-180",
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={{ duration: 0.18 }}
            role="radiogroup"
            aria-label={`Grupos de ${materia.nombre}`}
            className="flex flex-col px-1.5 pb-1.5"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export const SubjectGroupsRow = memo(SubjectGroupsRowComponent);
export default SubjectGroupsRow;
