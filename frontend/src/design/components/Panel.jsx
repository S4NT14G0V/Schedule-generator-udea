import { cx } from "../cx.js";

/**
 * Tarjeta / panel. `tone="muted"` para superficies grises sin sombra;
 * `tone="raised"` para tarjetas blancas con la sombra del sistema.
 */
export function Panel({ title, description, actions, tone = "raised", className, children }) {
  return (
    <section
      className={cx(
        "rounded-[22px]",
        tone === "raised" ? "bg-surface-raised shadow-[var(--shadow-resting)]" : "bg-surface-muted",
        className,
      )}
    >
      {(title || actions) && (
        <header className="flex items-start justify-between gap-4 px-5 pt-5">
          <div className="min-w-0">
            {title && (
              <h2 className="text-[17px] font-semibold tracking-tight text-foreground">{title}</h2>
            )}
            {description && <p className="mt-0.5 text-xs text-text-muted">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
        </header>
      )}
      <div className={title || actions ? "p-5 pt-4" : "p-5"}>{children}</div>
    </section>
  );
}

export default Panel;
