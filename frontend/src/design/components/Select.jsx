import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { cx } from "../cx.js";
import { IconCheck, IconChevronDown, IconClose, IconSearch } from "../icons.jsx";

const SEARCH_THRESHOLD = 8;
const MENU_MAX_HEIGHT = 320;
const MOBILE_QUERY = "(max-width: 767px)";
const COARSE_QUERY = "(pointer: coarse)";

const isMobileViewport = () =>
  typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches;
const isCoarsePointer = () =>
  typeof window !== "undefined" && window.matchMedia(COARSE_QUERY).matches;

const normalize = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/**
 * Selector propio al estilo de los menús de macOS/iOS.
 * - En escritorio: menú flotante junto al botón con la opción elegida marcada con ✓.
 * - En celular (< 768 px): hoja inferior que se adapta al teclado virtual (`visualViewport`)
 *   y no abre el teclado automáticamente, para ver las opciones de inmediato.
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
  const menuRef = useRef(null);
  const listRef = useRef(null);
  const searchRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [mobileSheet, setMobileSheet] = useState(false);
  const [viewport, setViewport] = useState(null);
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
    const vh = window.visualViewport?.height ?? window.innerHeight;
    const below = vh - r.bottom;
    const above = r.top;
    const placeAbove = below < Math.min(MENU_MAX_HEIGHT, 240) && above > below;
    const available = Math.max(140, (placeAbove ? above : below) - 16);
    setRect({
      left: r.left,
      width: r.width,
      top: r.bottom + 6,
      bottom: r.top - 6,
      placeAbove,
      maxHeight: Math.min(MENU_MAX_HEIGHT, available),
    });
  }, []);

  const readViewport = useCallback(() => {
    const vv = window.visualViewport;
    if (vv) {
      setViewport({ height: vv.height, top: vv.offsetTop });
    } else {
      setViewport({ height: window.innerHeight, top: 0 });
    }
  }, []);

  const openMenu = () => {
    if (disabled || loading) return;
    const sheet = isMobileViewport();
    setMobileSheet(sheet);
    if (sheet) {
      readViewport();
    } else {
      measure();
    }
    setQuery("");
    const idx = options.findIndex((o) => String(o.value) === String(value));
    setActive(Math.max(0, idx));
    setOpen(true);
  };

  const close = useCallback((focusTrigger = true) => {
    setOpen(false);
    if (focusTrigger && !isCoarsePointer()) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const choose = (opt) => {
    if (!opt) return;
    onChange?.(opt.value);
    close();
  };

  // Escritorio: reubica el menú si la ventana cambia y ciérralo al hacer clic fuera.
  useEffect(() => {
    if (!open || mobileSheet) return undefined;
    const onDown = (e) => {
      if (triggerRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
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
  }, [open, mobileSheet, measure, close]);

  // Celular: sigue el alto real sobre el teclado virtual y cierra con Esc.
  useEffect(() => {
    if (!open || !mobileSheet) return undefined;
    const vv = window.visualViewport;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close(false);
      }
    };
    vv?.addEventListener("resize", readViewport);
    vv?.addEventListener("scroll", readViewport);
    window.addEventListener("resize", readViewport);
    document.addEventListener("keydown", onKey);
    return () => {
      vv?.removeEventListener("resize", readViewport);
      vv?.removeEventListener("scroll", readViewport);
      window.removeEventListener("resize", readViewport);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, mobileSheet, readViewport, close]);

  // Enfoca el buscador (o la lista) al abrir solo en escritorio: en celular evita levantar el teclado.
  useLayoutEffect(() => {
    if (!open || mobileSheet || isCoarsePointer()) return;
    (searchable ? searchRef.current : listRef.current)?.focus({ preventScroll: true });
  }, [open, mobileSheet, searchable]);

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
            {open && mobileSheet && (
              <div
                style={
                  viewport
                    ? {
                        top: viewport.top,
                        height: viewport.height,
                      }
                    : undefined
                }
                className="fixed inset-x-0 top-0 z-[1100] flex h-dvh flex-col justify-end"
              >
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  onClick={() => close(false)}
                  className="absolute inset-0 bg-overlay"
                />
                <motion.div
                  ref={menuRef}
                  role="dialog"
                  aria-modal="true"
                  aria-label={label || placeholder}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 24, transition: { duration: 0.14 } }}
                  transition={{ type: "spring", bounce: 0, duration: 0.28 }}
                  style={{
                    maxHeight: viewport ? Math.max(220, Math.floor(viewport.height * 0.82)) : "82dvh",
                  }}
                  className="relative flex w-full flex-col overflow-hidden rounded-t-[22px] bg-surface-raised shadow-[var(--shadow-floating)] dark:bg-[#2c2c2e]"
                >
                  <div className="flex shrink-0 items-center justify-between gap-3 px-5 pb-2 pt-4">
                    <span className="truncate text-[17px] font-semibold tracking-tight text-foreground">
                      {label || placeholder}
                    </span>
                    <button
                      type="button"
                      aria-label="Cerrar"
                      onClick={() => close(false)}
                      className="inline-flex size-8 items-center justify-center rounded-full text-text-muted hover:text-foreground"
                    >
                      <IconClose className="size-[18px]" strokeWidth="2" />
                    </button>
                  </div>
                  {searchable && (
                    <div className="relative shrink-0 border-b border-border-subtle px-4 pb-3 pt-1">
                      <IconSearch className="pointer-events-none absolute left-7 top-[13px] size-4 text-text-muted" />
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
                        className="h-10 w-full rounded-xl bg-surface-muted pl-9 pr-3 text-[16px] text-foreground outline-none placeholder:text-text-muted"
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
                    className="scroll-soft min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] outline-none"
                  >
                    {filtered.length === 0 && (
                      <li className="px-3 py-8 text-center text-[14px] text-text-muted">
                        Sin resultados
                      </li>
                    )}
                    {filtered.map((opt, i) => {
                      const isSelected = String(opt.value) === String(value);
                      return (
                        <li
                          key={opt.value}
                          id={`${id}-opt-${i}`}
                          data-index={i}
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => choose(opt)}
                          className={cx(
                            "flex min-h-11 select-none items-center gap-3 rounded-xl px-3 py-2.5 text-[15px]",
                            isSelected
                              ? "bg-brand-subtle font-medium text-brand"
                              : "text-foreground active:bg-hover",
                          )}
                        >
                          <span className="flex size-4 shrink-0 items-center justify-center">
                            {isSelected && <IconCheck className="size-4" strokeWidth="2.25" />}
                          </span>
                          <span className="min-w-0 flex-1">{opt.label}</span>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              </div>
            )}
            {open && !mobileSheet && rect && (
              <motion.div
                ref={menuRef}
                initial={{ opacity: 0, y: rect.placeAbove ? 4 : -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
                style={{
                  left: rect.left,
                  width: Math.max(rect.width, 220),
                  ...(rect.placeAbove
                    ? { bottom: window.innerHeight - rect.bottom }
                    : { top: rect.top }),
                }}
                className="fixed z-[1100] overflow-hidden rounded-[14px] bg-surface-raised shadow-[var(--shadow-floating)] dark:bg-[#2c2c2e]"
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
                  style={{ maxHeight: Math.max(100, (rect.maxHeight ?? MENU_MAX_HEIGHT) - (searchable ? 49 : 0)) }}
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
                        onPointerMove={(e) => e.pointerType === "mouse" && setActive(i)}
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
