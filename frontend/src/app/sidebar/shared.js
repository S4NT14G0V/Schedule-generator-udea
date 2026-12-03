/* Piezas compartidas por las versiones del sidebar (exploración en Storybook).
 * Todas las versiones reciben las mismas props que SubjectsPane, así se pueden
 * intercambiar sin tocar el Workspace. */
import { useEffect, useMemo, useState } from "react";
import { conflictFor, hasSchedule } from "../scheduleLogic.js";

export const normalize = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/** Valor que solo se actualiza cuando deja de cambiar durante `ms`. */
export function useDebouncedValue(value, ms) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

/**
 * Búsqueda por nombre o código con espera: filtra cuando dejas de escribir (250 ms),
 * no con cada letra. Al borrar todo, la lista vuelve sin esperar.
 */
export function useSubjectSearch(materias = [], { debounce = 250 } = {}) {
  const [query, setQuery] = useState("");
  const debounced = useDebouncedValue(query, query.trim() ? debounce : 0);
  const results = useMemo(() => {
    const q = normalize(debounced.trim());
    if (!q) return materias;
    return materias.filter(
      (m) => normalize(m.nombre).includes(q) || normalize(m.codigo).includes(q),
    );
  }, [materias, debounced]);
  return { query, setQuery, results, searching: debounced.trim().length > 0 };
}

/** ¿La materia está elegida en el modo actual? */
export function isChosen(m, { mode, selected, gruposSeleccionados }) {
  return mode === "manual" ? gruposSeleccionados?.[m.codigo] != null : !!selected?.[m.codigo];
}

/** Estado de un grupo frente al horario actual. */
export function groupStatus(m, g, { gruposSeleccionados, events }) {
  if (String(gruposSeleccionados?.[m.codigo]) === String(g.numero)) return ["selected"];
  if (!hasSchedule(g)) return ["unscheduled"];
  if (!(g.cupoDisponible > 0)) return ["full"];
  const reason = conflictFor(g, m.codigo, events || []);
  return reason ? ["conflict", reason] : ["available"];
}
