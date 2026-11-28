import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { IconClose, IconSearch, Tip, cx } from "@/design";

const spring = { type: "spring", bounce: 0.1, duration: 0.42 };
/* Input y X aparecen cuando la caja ya casi terminó de estirarse. */
const appear = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { delay: 0.16, duration: 0.16 } },
  exit: { opacity: 0, transition: { duration: 0.06 } },
};

/**
 * Buscador en línea. Es UNA sola caja que siempre existe: cerrada mide lo que un botón
 * de ícono; abierta ocupa todo el ancho disponible. Motion anima el cambio de tamaño
 * (`layout`) y la lupa es el mismo elemento en los dos estados (`layout="position"`), así
 * que solo se desliza: nada se cruza ni se deforma.
 * Debe ir dentro de un contenedor `flex-1 justify-end` para poder estirarse.
 */
export function InlineSearch({ open, onOpenChange, query, onQuery, onSubmit, placeholder }) {
  const buttonRef = useRef(null);

  const close = () => {
    onQuery("");
    onOpenChange(false);
    // Devuelve el foco a la lupa sin desplazar nada.
    requestAnimationFrame(() => buttonRef.current?.focus({ preventScroll: true }));
  };

  return (
    <Tip label="Buscar materia" disabled={open} className={cx("flex", open && "w-full")}>
      <motion.div
        layout
        transition={spring}
        style={{ borderRadius: 10 }}
        className={cx(
          "relative flex h-9 items-center overflow-hidden transition-colors duration-200",
          open ? "w-full bg-surface-muted" : "w-9 hover:bg-hover",
        )}
      >
        <motion.span
          layout="position"
          transition={spring}
          className={cx(
            "pointer-events-none flex shrink-0",
            open ? "ml-3 text-text-muted" : "mx-auto text-text-secondary",
          )}
        >
          <IconSearch className="size-[18px]" />
        </motion.span>

        {!open && (
          <button
            ref={buttonRef}
            type="button"
            aria-label="Buscar materia"
            onClick={() => onOpenChange(true)}
            className="absolute inset-0 rounded-[10px]"
          />
        )}

        <AnimatePresence initial={false}>
          {open && (
            <motion.input
              key="input"
              layout="position"
              {...appear}
              autoFocus
              type="search"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  close();
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  onSubmit?.();
                }
              }}
              placeholder={placeholder}
              aria-label="Buscar materia"
              className="ml-2 h-full min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-text-muted focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
          )}
          {open && (
            <motion.button
              key="close"
              layout="position"
              {...appear}
              type="button"
              aria-label="Cerrar búsqueda"
              onClick={close}
              className="mr-1 inline-flex size-7 shrink-0 items-center justify-center rounded-full text-text-muted hover:text-foreground"
            >
              <IconClose className="size-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </Tip>
  );
}

export default InlineSearch;
