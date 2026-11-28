import { useState } from "react";
import { GroupOption, SchedulePager, SubjectGroupsRow, SubjectRow, WeekGrid } from "@/design";
import { buildEvents, newBlock, summarizeGroup } from "@/app/scheduleLogic.js";
import { horarios, materias } from "../fixtures.js";

export default { title: "Horario/Piezas" };

export const FilaDeMateria = {
  render: function Render() {
    const [sel, setSel] = useState({ [materias[0].codigo]: true });
    const toggle = (c) =>
      setSel((s) => {
        const n = { ...s };
        if (n[c]) delete n[c];
        else n[c] = true;
        return n;
      });
    return (
      <ul className="flex w-[340px] flex-col gap-0.5">
        {materias.slice(0, 6).map((m) => (
          <li key={m.codigo}>
            <SubjectRow materia={m} selected={!!sel[m.codigo]} onToggle={toggle} />
          </li>
        ))}
      </ul>
    );
  },
};

export const FilaSinCupos = {
  render: () => (
    <div className="w-[340px]">
      <SubjectRow
        materia={{ codigo: "X-900", nombre: "Seminario de Grado", grupos: [{ cupoDisponible: 0 }] }}
        selected={false}
      />
    </div>
  ),
};

export const Paginacion = {
  render: function Render() {
    const [i, setI] = useState(0);
    return <SchedulePager index={i} total={10} onChange={setI} />;
  },
};

export const VistaSemanal = {
  parameters: { layout: "padded" },
  render: () => (
    <div className="mx-auto max-w-5xl rounded-[22px] bg-surface-raised p-5 shadow-[var(--shadow-resting)]">
      <WeekGrid grupos={horarios[0]?.grupos} />
    </div>
  ),
};

export const VistaSemanalVacia = {
  parameters: { layout: "padded" },
  render: () => (
    <div className="mx-auto max-w-5xl rounded-[22px] bg-surface-raised p-5 shadow-[var(--shadow-resting)]">
      <WeekGrid grupos={[]} />
    </div>
  ),
};

export const MateriaConGrupos = {
  render: function Render() {
    const [chosen, setChosen] = useState(2);
    const m = materias[0];
    return (
      <div className="w-[340px]">
        <SubjectGroupsRow materia={m} expanded chosenGroup={chosen}>
          {m.grupos.map((g) => (
            <GroupOption
              key={g.numero}
              grupo={g}
              summary={summarizeGroup(g)}
              status={
                chosen === g.numero ? "selected" : g.cupoDisponible > 0 ? "available" : "full"
              }
              onChoose={(gr) => setChosen(gr.numero)}
            />
          ))}
        </SubjectGroupsRow>
      </div>
    );
  },
};

export const GrupoConChoque = {
  render: () => (
    <div className="w-[340px]">
      <GroupOption
        grupo={materias[1].grupos[0]}
        summary={summarizeGroup(materias[1].grupos[0])}
        status="conflict"
        reason="Calculo Diferencial"
      />
    </div>
  ),
};

export const SemanaInteractiva = {
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Arrastra con el mouse sobre un espacio libre para crear un bloque personal; toca un bloque para ver su detalle.",
      },
    },
  },
  render: function Render() {
    const [blocks, setBlocks] = useState([]);
    const events = buildEvents({ mode: "automatico", horarios, index: 0, blocks });
    return (
      <div className="mx-auto max-w-5xl rounded-[22px] bg-surface-raised p-5 shadow-[var(--shadow-resting)]">
        <WeekGrid
          events={events}
          minDays={6}
          onCreateBlock={(r) => setBlocks((b) => [...b, newBlock({ ...r, scheduleIndex: 0 })])}
        />
      </div>
    );
  },
};

export const SoltarMateria = {
  parameters: { layout: "padded" },
  render: () => {
    const m = materias[2];
    const slots = m.grupos
      .filter((g) => g.cupoDisponible > 0)
      .flatMap((g) =>
        g.horarios.flatMap((h) =>
          h.dias.map((dia) => ({
            key: `${g.numero}-${dia}-${h.horaInicio}`,
            dia,
            inicio: h.horaInicio,
            fin: h.horaFin,
            color: "#5856d6",
            grupos: [g],
          })),
        ),
      );
    return (
      <div className="mx-auto max-w-5xl rounded-[22px] bg-surface-raised p-5 shadow-[var(--shadow-resting)]">
        <WeekGrid events={[]} minDays={6} dropSlots={slots} />
      </div>
    );
  },
};
