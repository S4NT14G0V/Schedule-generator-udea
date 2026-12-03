import { useContext, useState } from "react";
import { motion } from "framer-motion";
import { cx, spring } from "../cx.js";
import { MorphSettledContext } from "./morphState.js";

/* Un id nuevo por cada montaje. Con useId, un control que se vuelve a montar en el mismo
 * sitio (ej. dentro de un popover que se cierra y se abre) repetía el layoutId y framer
 * deslizaba el indicador desde donde quedó la vez anterior. */
let nextIndicator = 0;

/**
 * Opciones excluyentes (2–4). Un único indicador se desliza a la opción activa.
 * options: [{ value, label }]
 */
export function SegmentedControl({
  options,
  value,
  onChange,
  label,
  size = "md",
  fullWidth = false,
  className,
}) {
  const [id] = useState(() => `seg-${++nextIndicator}`);
  // Dentro de un panel morph, el indicador solo usa layoutId cuando el panel ya llegó:
  // mientras crece, es un elemento normal que se mueve con él.
  const settled = useContext(MorphSettledContext);
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx(
        "relative inline-flex rounded-full bg-surface-muted p-[3px]",
        fullWidth && "flex w-full",
        className,
      )}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange?.(opt.value)}
            className={cx(
              "relative flex-1 whitespace-nowrap rounded-full font-medium transition-colors duration-150",
              size === "sm" ? "h-7 px-3 text-[13px]" : "h-8 px-4 text-[14px]",
              selected ? "text-foreground" : "text-text-muted hover:text-text-secondary",
            )}
          >
            {selected && (
              <motion.span
                layoutId={settled ? id : undefined}
                // Solo se mide al cambiar de opción, no en cada render del panel.
                layoutDependency={value}
                transition={spring}
                className="absolute inset-0 rounded-full bg-background shadow-[var(--shadow-raised)] dark:bg-[#3a3a3c]"
              />
            )}
            <span className="relative">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedControl;
