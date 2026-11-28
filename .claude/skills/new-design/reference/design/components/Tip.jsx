import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";

const OPEN_DELAY = 450;

/**
 * Tooltip del sistema. Úsalo en vez del atributo `title` nativo.
 * Envuelve cualquier elemento interactivo (botón, enlace…).
 */
export function Tip({
  label,
  shortcut,
  side = "bottom",
  disabled = false,
  className = "inline-flex",
  children,
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const anchorRef = useRef(null);
  const timer = useRef(null);
  const id = useId();

  const show = useCallback(() => {
    clearTimeout(timer.current);
    if (disabled) return;
    timer.current = setTimeout(() => {
      const el = anchorRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setPos({
        x: r.left + r.width / 2,
        y: side === "top" ? r.top - 8 : r.bottom + 8,
      });
      setOpen(true);
    }, OPEN_DELAY);
  }, [side, disabled]);

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setOpen(false);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Un span envolvente recibe los eventos: así no tocamos el ref ni los props del hijo.
  return (
    <>
      <span
        ref={anchorRef}
        className={className}
        aria-describedby={open ? id : undefined}
        onPointerEnter={(e) => e.pointerType === "mouse" && show()}
        onPointerLeave={hide}
        // Solo con foco de teclado: si el foco vuelve por código (ej. al cerrar un popover
        // con el mouse), el tooltip no debe quedarse abierto.
        onFocusCapture={(e) => e.target.matches?.(":focus-visible") && show()}
        onBlurCapture={hide}
        onPointerDownCapture={hide}
      >
        {children}
      </span>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && pos && !disabled && (
              <motion.div
                id={id}
                role="tooltip"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                style={{
                  left: pos.x,
                  top: pos.y,
                  translate: side === "top" ? "-50% -100%" : "-50% 0",
                }}
                className="pointer-events-none fixed z-[1000] flex items-center gap-2 whitespace-nowrap rounded-lg bg-foreground px-2.5 py-1 text-xs font-medium text-background shadow-[var(--shadow-raised)]"
              >
                {label}
                {shortcut && <kbd className="font-sans text-[11px] opacity-60">{shortcut}</kbd>}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

export default Tip;
