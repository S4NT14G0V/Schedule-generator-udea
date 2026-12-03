const TOKENS = [
  ["background", "Fondo de página"],
  ["surface-muted", "Superficie gris: inputs, tarjetas suaves"],
  ["surface-raised", "Tarjetas y modales"],
  ["foreground", "Texto principal"],
  ["text-secondary", "Texto secundario"],
  ["text-muted", "Ayudas y metadatos"],
  ["border", "Bordes"],
  ["border-subtle", "Divisores"],
  ["brand", "Acento: acción principal, enlaces"],
  ["brand-subtle", "Fondo de selección"],
  ["destructive", "Error y peligro"],
];

function Swatches() {
  return (
    <div className="grid w-[min(720px,90vw)] grid-cols-1 gap-3 sm:grid-cols-2">
      {TOKENS.map(([name, use]) => (
        <div key={name} className="flex items-center gap-3 rounded-2xl bg-surface-muted p-3">
          <span
            className="size-11 shrink-0 rounded-xl shadow-[var(--shadow-resting)]"
            style={{ background: `var(--${name})` }}
          />
          <span className="min-w-0">
            <code className="block text-[13px] font-medium text-foreground">{name}</code>
            <span className="block text-xs text-text-muted">{use}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function Shadows() {
  return (
    <div className="flex flex-wrap gap-8 p-6">
      {["resting", "raised", "floating"].map((s) => (
        <div
          key={s}
          className="flex size-36 items-end rounded-[22px] bg-surface-raised p-4 text-[13px] text-text-muted"
          style={{ boxShadow: `var(--shadow-${s})` }}
        >
          --shadow-{s}
        </div>
      ))}
    </div>
  );
}

export default { title: "Fundamentos/Colores y sombras" };

export const Tokens = { render: () => <Swatches /> };
export const Sombras = { render: () => <Shadows /> };
