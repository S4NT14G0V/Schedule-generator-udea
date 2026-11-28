import { cx } from "../cx.js";

/** Bloque gris pulsante para estados de carga. */
export function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cx("animate-pulse rounded-lg bg-surface-muted", className)}
    />
  );
}

/** Estado vacío / error: ícono + frase corta + acción opcional. */
export function EmptyState({ icon, title, description, action, className }) {
  return (
    <div
      className={cx("flex flex-col items-center justify-center px-6 py-12 text-center", className)}
    >
      {icon && (
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-surface-muted text-text-muted [&_svg]:size-[22px]">
          {icon}
        </div>
      )}
      <p className="text-[17px] font-semibold tracking-tight text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-xs text-[15px] text-text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
