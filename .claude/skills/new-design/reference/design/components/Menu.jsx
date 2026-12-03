import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { cx } from "../cx.js";

/**
 * Menú de acciones (como los menús desplegables de macOS).
 * `trigger` recibe { open, toggle, ref, props } para dibujar el botón que lo abre.
 * items: [{ label, description?, icon?, onSelect, disabled? }]
 */
export function Menu({ items = [], align = "end", trigger, label = "Menú" }) {
  const id = useId();
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState(null);

  const close = useCallback((focus = true) => {
    setOpen(false);
    if (focus) triggerRef.current?.focus({ preventScroll: true });
  }, []);

  const openMenu = () => {
    const r = triggerRef.current?.getBoundingClientRect();
    if (!r) return;
    setPos({ top: r.bottom + 6, left: r.left, right: window.innerWidth - r.right });
    setActive(0);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (triggerRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
      close(false);
    };
    const onScroll = () => close(false);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("resize", onScroll);
    menuRef.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", onScroll);
    };
  }, [open, close]);

  const run = (item) => {
    if (!item || item.disabled) return;
    close();
    item.onSelect?.();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + items.length) % items.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      run(items[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      close(false);
    }
  };

  return (
    <>
      {trigger({
        open,
        ref: triggerRef,
        props: {
          "aria-haspopup": "menu",
          "aria-expanded": open,
          "aria-controls": open ? id : undefined,
          onClick: () => (open ? close() : openMenu()),
        },
      })}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && pos && (
              <motion.div
                ref={menuRef}
                id={id}
                role="menu"
                aria-label={label}
                tabIndex={-1}
                onKeyDown={onKeyDown}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
                style={
                  align === "end"
                    ? { top: pos.top, right: pos.right }
                    : { top: pos.top, left: pos.left }
                }
                className="fixed z-[1100] min-w-[220px] rounded-[14px] bg-surface-raised dark:bg-[#2c2c2e] p-1.5 shadow-[var(--shadow-floating)] outline-none"
              >
                {items.map((item, i) => (
                  <div
                    key={item.label}
                    role="menuitem"
                    aria-disabled={item.disabled || undefined}
                    onPointerMove={() => setActive(i)}
                    onClick={() => run(item)}
                    className={cx(
                      "flex cursor-default select-none items-center gap-3 rounded-lg px-2.5 py-2",
                      i === active && !item.disabled ? "bg-brand text-on-brand" : "text-foreground",
                      item.disabled && "opacity-40",
                    )}
                  >
                    {item.icon && (
                      <span className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-4">
                        {item.icon}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block text-[15px]">{item.label}</span>
                      {item.description && (
                        <span
                          className={cx(
                            "block text-xs",
                            i === active ? "text-on-brand/80" : "text-text-muted",
                          )}
                        >
                          {item.description}
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

export default Menu;
