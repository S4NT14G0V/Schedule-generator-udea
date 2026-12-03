import { IconButton } from "../components/IconButton.jsx";
import { IconChevronLeft, IconChevronRight } from "../icons.jsx";

/** Navegación entre opciones de horario: "Opción 2 de 10". */
export function SchedulePager({ index, total, onChange }) {
  if (!total) return null;
  return (
    <div className="flex items-center gap-1">
      <IconButton
        label="Opción anterior"
        size="sm"
        disabled={index <= 0}
        onClick={() => onChange?.(index - 1)}
      >
        <IconChevronLeft />
      </IconButton>
      <span
        className="min-w-[96px] text-center text-[13px] text-text-secondary tabular-nums"
        aria-live="polite"
      >
        Opción <span className="font-semibold text-foreground">{index + 1}</span> de {total}
      </span>
      <IconButton
        label="Siguiente opción"
        size="sm"
        disabled={index >= total - 1}
        onClick={() => onChange?.(index + 1)}
      >
        <IconChevronRight />
      </IconButton>
    </div>
  );
}

export default SchedulePager;
