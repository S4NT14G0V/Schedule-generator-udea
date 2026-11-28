const SCALE = [
  [
    "Hero",
    "text-[clamp(2.4rem,7vw,3.25rem)] font-bold tracking-[-0.035em] leading-[1.05]",
    "Arma tu horario.",
  ],
  ["Página", "text-[28px] font-semibold tracking-tight", "Tu semana"],
  ["Sección", "text-[22px] font-semibold tracking-tight", "Materias"],
  ["Tarjeta", "text-[17px] font-semibold tracking-tight", "Cálculo Diferencial"],
  ["Cuerpo", "text-[15px]", "Elige tu facultad y programa para empezar."],
  ["Ayuda", "text-xs text-text-muted", "MOCK-101 · 2 grupos con cupo"],
];

export default { title: "Fundamentos/Tipografía" };

export const Escala = {
  render: () => (
    <div className="flex w-[min(720px,90vw)] flex-col divide-y divide-border-subtle">
      {SCALE.map(([name, cls, sample]) => (
        <div key={name} className="flex items-baseline gap-6 py-4">
          <span className="w-20 shrink-0 text-xs text-text-muted">{name}</span>
          <span className={`text-foreground ${cls}`}>{sample}</span>
        </div>
      ))}
    </div>
  ),
};
