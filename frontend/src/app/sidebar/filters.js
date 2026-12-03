/* Filtros del sidebar completo (exploración). Sin estado: reciben materias y filtros. */
import { normalizeDay } from "@/utils/days.js";
import { isChosen } from "./shared.js";

export const JORNADAS = [
  { value: "manana", label: "Mañana", min: 6, max: 12 },
  { value: "tarde", label: "Tarde", min: 12, max: 18 },
  { value: "noche", label: "Noche", min: 18, max: 22 },
];

export const DIAS = [
  { value: "Lunes", label: "L" },
  { value: "Martes", label: "M" },
  { value: "Miércoles", label: "X" },
  { value: "Jueves", label: "J" },
  { value: "Viernes", label: "V" },
  { value: "Sábado", label: "S" },
];

/** show: "todas" | "cupo" | "elegidas"; jornadas y dias vacíos = sin restricción. */
export const DEFAULT_FILTERS = { show: "todas", jornadas: [], dias: [] };

export function filtersActive(f) {
  return f.show !== "todas" || f.jornadas.length > 0 || f.dias.length > 0;
}

/** ¿Todas las clases del grupo caben en los días y jornadas elegidos? */
function groupFits(g, f) {
  const ranges = JORNADAS.filter((j) => f.jornadas.includes(j.value));
  return (g.horarios || []).every((h) => {
    const daysOk = !f.dias.length || h.dias.every((d) => f.dias.includes(normalizeDay(d)));
    const hoursOk =
      !ranges.length || ranges.some((j) => h.horaInicio >= j.min && h.horaFin <= j.max);
    return daysOk && hoursOk;
  });
}

/**
 * Materias que pasan los filtros. Una materia pasa si tiene al menos un grupo que cabe en
 * los días y jornadas elegidos (y con cupo, si se pide). "Elegidas" ignora el resto.
 */
export function applyFilters(materias, f, chosenProps) {
  if (!filtersActive(f)) return materias;
  return materias.filter((m) => {
    if (f.show === "elegidas") return isChosen(m, chosenProps);
    return (m.grupos || []).some(
      (g) => (f.show !== "cupo" || g.cupoDisponible > 0) && groupFits(g, f),
    );
  });
}
