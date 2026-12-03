import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { cx } from "../cx.js";
import { IconCheck, IconChevronDown, IconSearch } from "../icons.jsx";

const SEARCH_THRESHOLD = 8;
const MENU_MAX_HEIGHT = 320;

const normalize = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/**
 * Selector propio al estilo de los menús de macOS/iOS.
 * - Menú flotante con la opción elegida marcada con ✓.
 * - Teclado: ↑ ↓ Inicio Fin para moverse, Enter para elegir, Esc para cerrar.
 * - Con más de 8 opciones muestra un buscador.
 * options: [{ value, label }]
 */
export function Select({
  label,
  value,
  onChange,
  options = [],
  placeholder = "Seleccionar",
  loading = false,
  disabled = false,
  className,
}) {
  const id = useId();
  const listId = `${id}-list`;
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const searchRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [rect, setRect] = useState(null);

  const selected = options.find((o) => String(o.value) === String(value));
  const searchable = options.length > SEARCH_THRESHOLD;

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return q ? options.filter((o) => normalize(o.label).includes(q)) : options;
  }, [options, query]);

  const measure = useCallback(() => {
    const r = triggerRef.current?.getBoundingClientRect();
    if (!r) return;
    const below = window.innerHeight - r.bottom;
    const placeAbove = below < Math.min(MENU_MAX_HEIGHT, 240) && r.top > below;
    setRect({ left: r.left, width: r.width, top: r.bottom + 6, bottom: r.top - 6, placeAbove });
  }, []);

  const openMenu = () => {
    if (disabled || loading) return;
    measure();
    setQuery("");
    const idx = options.findIndex((o) => String(o.value) === String(value));
    setActive(Math.max(0, idx));
    setOpen(true);
  };

  const close = useCallback((focusTrigger = true) => {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus({ preventScroll: true });
  }, []);

  const choose = (opt) => {
    if (!opt) return;
    onChange?.(opt.value);
    close();
  };

  // Reubica el menú si la ventana cambia; ciérralo al hacer clic fuera.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (triggerRef.current?.contains(e.target) || listRef.current?.contains(e.target)) return;
      close(false);
    };
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, measure, close]);

  // Enfoca el buscador (o la lista) al abrir.
  useLayoutEffect(() => {
    if (!open) return;
    (searchable ? searchRef.current : listRef.current)?.focus({ preventScroll: true });
  }, [open, searchable]);

  // Mantiene visible la opción activa.
  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const onKeyDown = (e) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    const last = filtered.length - 1;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(last, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(last);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(filtered[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === "Tab") {
      close(false);
    }
  };

  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      {label && (
        <span id={`${id}-label`} className="px-1 text-[13px] font-medium text-text-secondary">
          {label}
        </span>
      )}
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-labelledby={label ? `${id}-label ${id}-value` : undefined}
        disabled={disabled || loading}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onKeyDown}
        className={cx(
          "flex h-11 w-full items-center justify-between gap-3 rounded-xl bg-surface-muted pl-4 pr-3 text-left text-[15px] outline-none",
          "transition-[box-shadow,opacity] duration-150 focus-visible:outline-none",
          open || "focus-visible:shadow-[0_0_0_3px_var(--brand-subtle)]",
          open && "shadow-[0_0_0_3px_var(--brand-subtle)]",
          "disabled:opacity-50",
        )}
      >
        <span
          id={`${id}-value`}
          className={cx("min-w-0 truncate", selected ? "text-foreground" : "text-text-muted")}
        >
          {loading ? "Cargando…" : selected?.label || placeholder}
        </span>
        {loading ? (
          <span className="size-4 shrink-0 animate-spin rounded-full border-2 border-text-muted border-r-transparent" />
        ) : (
          <IconChevronDown
            className={cx(
              "size-4 shrink-0 text-text-muted transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        )}
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && rect && (
              <motion.div
                initial={{ opacity: 0, y: rect.placeAbove ? 4 : -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
                style={{
                  left: rect.left,
                  width: Math.max(rect.width, 220),
                  ...(rect.placeAbove
                    ? { bottom: window.innerHeight - rect.bottom }
                    : { top: rect.top }),
                }}
                className="fixed z-[1100] overflow-hidden rounded-[14px] bg-surface-raised dark:bg-[#2c2c2e] shadow-[var(--shadow-floating)]"
              >
                {searchable && (
                  <div className="relative border-b border-border-subtle p-2">
                    <IconSearch className="pointer-events-none absolute left-4.5 top-1/2 size-4 -translate-y-1/2 text-text-muted" />
                    <input
                      ref={searchRef}
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setActive(0);
                      }}
                      onKeyDown={onKeyDown}
                      placeholder="Buscar"
                      aria-label="Buscar opción"
                      aria-controls={listId}
                      aria-activedescendant={filtered[active] ? `${id}-opt-${active}` : undefined}
                      className="h-8 w-full rounded-lg bg-surface-muted pl-8 pr-3 text-[14px] text-foreground outline-none placeholder:text-text-muted"
                    />
                  </div>
                )}
                <ul
                  ref={listRef}
                  id={listId}
                  role="listbox"
                  tabIndex={-1}
                  aria-labelledby={label ? `${id}-label` : undefined}
                  aria-activedescendant={filtered[active] ? `${id}-opt-${active}` : undefined}
                  onKeyDown={onKeyDown}
                  style={{ maxHeight: MENU_MAX_HEIGHT - (searchable ? 49 : 0) }}
                  className="scroll-soft overflow-y-auto p-1.5 outline-none"
                >
                  {filtered.length === 0 && (
                    <li className="px-3 py-6 text-center text-[13px] text-text-muted">
                      Sin resultados
                    </li>
                  )}
                  {filtered.map((opt, i) => {
                    const isSelected = String(opt.value) === String(value);
                    const isActive = i === active;
                    return (
                      <li
                        key={opt.value}
                        id={`${id}-opt-${i}`}
                        data-index={i}
                        role="option"
                        aria-selected={isSelected}
                        onPointerMove={() => setActive(i)}
                        onClick={() => choose(opt)}
                        className={cx(
                          "flex cursor-default select-none items-center gap-2 rounded-lg py-2 pl-2 pr-3 text-[15px]",
                          isActive ? "bg-brand text-on-brand" : "text-foreground",
                        )}
                      >
                        <span className="flex size-4 shrink-0 items-center justify-center">
                          {isSelected && <IconCheck className="size-4" strokeWidth="2.25" />}
                        </span>
                        <span className="min-w-0 truncate">{opt.label}</span>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

export default Select;
