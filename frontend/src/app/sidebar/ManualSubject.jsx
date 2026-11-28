import { useState } from "react";
import { GroupOption, SubjectGroupsMorph } from "@/design";
import { summarizeGroup } from "../scheduleLogic.js";
import { setSubjectDragImage } from "../dragImage.js";
import { groupStatus } from "./shared.js";

/**
 * Materia del modo manual, igual en todas las versiones del sidebar.
 * Sus grupos se abren en un morph que nace de la fila (popover al lado o modal).
 * Al elegir un grupo, el panel se cierra; al pasar por un grupo se previsualiza en la semana.
 */
export function ManualSubject({ materia, props }) {
  const { gruposSeleccionados, events, onChooseGroup, onPreview, onDragSubject } = props;
  const placement = props.groupsPlacement || "side";
  const [open, setOpen] = useState(false);

  const close = () => {
    onPreview?.(materia, null);
    setOpen(false);
  };

  return (
    <SubjectGroupsMorph
      materia={materia}
      chosenGroup={gruposSeleccionados?.[materia.codigo] ?? null}
      open={open}
      onOpenChange={(next) => (next ? setOpen(true) : close())}
      placement={placement}
      draggable={props.drag?.subjects !== false}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(materia.codigo));
        setSubjectDragImage(e, materia, gruposSeleccionados?.[materia.codigo]);
        onDragSubject?.(materia);
      }}
      onDragEnd={() => onDragSubject?.(null)}
    >
      {(materia.grupos || []).map((g) => {
        const [status, reason] = groupStatus(materia, g, { gruposSeleccionados, events });
        return (
          <GroupOption
            key={g.numero}
            grupo={g}
            summary={summarizeGroup(g)}
            status={status}
            reason={reason}
            onChoose={(grupo) => {
              onChooseGroup?.(materia, status === "selected" ? null : grupo.numero);
              close();
            }}
            onPreview={(grupo) => onPreview?.(materia, grupo)}
          />
        );
      })}
    </SubjectGroupsMorph>
  );
}

export default ManualSubject;
