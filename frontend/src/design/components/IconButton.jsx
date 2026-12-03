import { forwardRef } from "react";
import { cx } from "../cx.js";
import { Tip } from "./Tip.jsx";

const SIZES = {
  sm: "size-8 [&_svg]:size-4",
  md: "size-9 [&_svg]:size-[18px]",
};

/**
 * Botón de solo ícono. `label` es obligatorio: se usa como `aria-label` y como tooltip.
 * Solo muestra fondo al pasar el cursor.
 */
export const IconButton = forwardRef(function IconButton(
  { label, shortcut, size = "md", active = false, className, children, ...props },
  ref,
) {
  return (
    <Tip label={label} shortcut={shortcut}>
      <button
        ref={ref}
        type="button"
        aria-label={label}
        aria-pressed={active || undefined}
        className={cx(
          "inline-flex shrink-0 items-center justify-center rounded-lg text-text-secondary",
          "transition-[background-color,color,transform] duration-150 hover:bg-hover hover:text-foreground active:scale-[0.94]",
          "disabled:pointer-events-none disabled:opacity-35",
          active && "bg-hover text-foreground",
          SIZES[size],
          className,
        )}
        {...props}
      >
        {children}
      </button>
    </Tip>
  );
});

export default IconButton;
