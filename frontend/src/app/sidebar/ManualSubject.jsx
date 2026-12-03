import { memo, useSyncExternalStore } from "react";
import { GroupOption, SubjectGroupsMorph } from "@/design";
import { subjectHasSchedule, summarizeGroup } from "../scheduleLogic.js";
import { setSubjectDragImage } from "../dragImage.js";
import { groupStatus } from "./shared.js";

/**
 * Materia del modo manual. Sus grupos se abren en un morph que nace de la fila; al elegir un
 * grupo, el panel se cierra; al pasar por un grupo se previsualiza en la semana.
 *
 * Rendimiento (con cientos de materias):
 * - `memo` y props estables; `actions` son funciones estables del sidebar.
 * - Su grupo elegido, abierta/cerrada y los eventos de la semana vienen de `rowStore`
 *   (useSyncExternalStore): solo cambia esta fila, no la lista entera.
 * - Los grupos (estado, choques, resumen) solo se calculan con el panel abierto.
 */
function ManualSubjectComponent({ materia, dragEnabled, placement = "side", actions, rowStore }) {
  const chosenGroup = useSyncExternalStore(
    rowStore.subscribe,
    () => rowStore.get().chosen?.[materia.codigo] ?? null,
  );
  const open = useSyncExternalStore(
    rowStore.subscribe,
    () => rowStore.get().openCode === materia.codigo,
  );
  const events = useSyncExternalStore(rowStore.subscribe, () =>
    rowStore.get().openCode === materia.codigo ? rowStore.get().events : null,
  );
  const close = () => {
    actions.preview(materia, null);
    rowStore.setOpen(materia.codigo, false);
  };

  const options = open
    ? (materia.grupos || []).map((g) => {
        const [status, reason] = groupStatus(materia, g, {
          gruposSeleccionados: { [materia.codigo]: chosenGroup },
          events,
        });
        return (
          <GroupOption
            key={g.numero}
            grupo={g}
            summary={summarizeGroup(g)}
            status={status}
            reason={reason}
            onChoose={(grupo) => {
              actions.choose(materia, status === "selected" ? null : grupo.numero);
              close();
            }}
            onPreview={(grupo) => actions.preview(materia, grupo)}
          />
        );
      })
    : null;

  return (
    <SubjectGroupsMorph
      materia={materia}
      chosenGroup={chosenGroup}
      open={open}
      onOpenChange={(next) => (next ? rowStore.setOpen(materia.codigo, true) : close())}
      placement={placement}
      draggable={dragEnabled}
      // Sin ningún grupo con día y hora: bloqueada (no hay nada que poner en la semana).
      disabled={!subjectHasSchedule(materia)}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(materia.codigo));
        setSubjectDragImage(e, materia, chosenGroup);
        actions.drag(materia);
      }}
      onDragEnd={() => actions.drag(null)}
    >
      {options}
    </SubjectGroupsMorph>
  );
}

export const ManualSubject = memo(ManualSubjectComponent);
export default ManualSubject;
