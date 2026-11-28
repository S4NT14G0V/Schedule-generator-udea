import { forwardRef } from "react";
import { cx } from "../cx.js";
import { IconClose, IconSearch } from "../icons.jsx";

/** Campo de búsqueda gris, sin borde, con botón para limpiar. */
export const SearchField = forwardRef(function SearchField(
  { value, onChange, placeholder = "Buscar", label = "Buscar", className, ...props },
  ref,
) {
  return (
    <div className={cx("relative flex items-center", className)}>
      <IconSearch className="pointer-events-none absolute left-3 size-4 text-text-muted" />
      <input
        ref={ref}
        type="search"
        aria-label={label}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className={cx(
          "h-9 w-full rounded-[10px] bg-surface-muted pl-9 pr-9 text-[15px] text-foreground",
          "placeholder:text-text-muted outline-none transition-shadow",
          "focus:shadow-[0_0_0_3px_var(--brand-subtle)] focus-visible:outline-none",
          "[&::-webkit-search-cancel-button]:hidden",
        )}
        {...props}
      />
      {value ? (
        <button
          type="button"
          aria-label="Limpiar búsqueda"
          onClick={() => onChange?.("")}
          className="absolute right-2 inline-flex size-5 items-center justify-center rounded-full bg-text-muted/60 text-background transition-opacity hover:opacity-80"
        >
          <IconClose className="size-3" strokeWidth="2.5" />
        </button>
      ) : null}
    </div>
  );
});

export default SearchField;
