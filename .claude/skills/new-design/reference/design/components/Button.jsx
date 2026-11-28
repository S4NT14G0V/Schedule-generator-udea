import { forwardRef } from "react";
import { cx } from "../cx.js";

const VARIANTS = {
  primary: "bg-brand text-on-brand hover:bg-brand-hover",
  secondary: "bg-surface-muted text-foreground hover:bg-hover",
  ghost: "bg-transparent text-brand hover:bg-brand-subtle",
  destructive: "bg-surface-muted text-destructive hover:bg-hover",
};

const SIZES = {
  sm: "h-8 px-3.5 text-[13px] gap-1.5",
  md: "h-10 px-5 text-[15px] gap-2",
  lg: "h-12 px-7 text-[17px] gap-2",
};

function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent opacity-80"
    />
  );
}

/**
 * Botón con texto, en forma de píldora.
 * Un solo `primary` por pantalla; el resto, `secondary` o `ghost`.
 */
export const Button = forwardRef(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    fullWidth = false,
    disabled,
    className,
    children,
    type = "button",
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        "inline-flex select-none items-center justify-center rounded-full font-medium tracking-[-0.01em]",
        "transition-[background-color,transform,opacity] duration-150 active:scale-[0.97]",
        "disabled:pointer-events-none disabled:opacity-40",
        VARIANTS[variant],
        SIZES[size],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
});

export default Button;
