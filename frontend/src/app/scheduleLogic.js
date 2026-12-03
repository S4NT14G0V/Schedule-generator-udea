/* Lógica pura del horario: eventos a dibujar, choques y huecos para soltar.
 * Compatible con el formato del store que usa el diseño anterior. */
import { normalizeDay } from "@/utils/days.js";
import { DAYS, subjectColor } from "@/design";

export const BLOCK_COLOR = "#8e8e93";
const FIRST_HOUR = 6; // horaIndex 0 del formato anterior = 6:00

/* ---------- Bloques personales (formato del store: diaIndex, horaIndex, duracion) ---------- */

export function blockToEvent(b) {
  const inicio = FIRST_HOUR + b.horaIndex;
  return {
    key: `block-${b.id}`,
    kind: "block",
    blockId: b.id,
    nombre: b.name || "Bloque personal",
    dia: DAYS[b.diaIndex],
    inicio,
    fin: inicio + b.duracion,
    color: b.color && b.color !== "#3b82f6" ? b.color : BLOCK_COLOR,
  };
}

export function newBlock({ dia, inicio, fin, scheduleIndex }) {
  return {
    id: Date.now() + Math.round(Math.random() * 1000),
    name: "Bloque personal",
    diaIndex: DAYS.indexOf(dia),
    horaIndex: inicio - FIRST_HOUR,
    duracion: fin - inicio,
    color: BLOCK_COLOR,
    scheduleIndex,
  };
}

/** Un bloque pertenece a la vista actual: en automático, a su opción; en manual, a ninguna. */
export function blockVisible(b, mode, index) {
  return mode === "automatico" ? b.scheduleIndex === index : b.scheduleIndex == null;
}

/* ---------- Grupos ---------- */

/** ¿Este horario tiene al menos un día reconocible y una hora de inicio y fin válidas? */
function validSlot(h) {
  const inicio = Number(h?.horaInicio);
  const fin = Number(h?.horaFin);
  const dias = (h?.dias || []).map(normalizeDay).filter((d) => DAYS.includes(d));
  return dias.length > 0 && Number.isFinite(inicio) && Number.isFinite(fin) && fin > inicio;
}

/** ¿El grupo tiene día y hora? Sin eso no se puede poner en la semana: va bloqueado. */
export function hasSchedule(grupo) {
  return (grupo?.horarios || []).some(validSlot);
}

/** ¿La materia tiene algún grupo con día y hora? Si no, la materia va bloqueada. */
export function subjectHasSchedule(materia) {
  return (materia?.grupos || []).some(hasSchedule);
}

function groupEvents(g, kind = "class") {
  const out = [];
  (g.horarios || []).forEach((h, hi) => {
    (h.dias || []).map(normalizeDay).forEach((dia) => {
      out.push({
        key: `${kind}-${g.codigoMateria}-${g.numeroGrupo}-${hi}-${dia}`,
        kind,
        codigo: g.codigoMateria,
        nombre: g.nombreMateria,
        grupo: g.numeroGrupo,
        profesor: g.profesor,
        dia,
        inicio: Number(h.horaInicio),
        fin: Number(h.horaFin),
        aula: h.aula,
        color: subjectColor(g.codigoMateria),
      });
    });
  });
  return out;
}

/** Grupos elegidos a mano, con la forma { codigoMateria, nombreMateria, numeroGrupo, … }. */
export function manualGroups(materias = [], gruposSeleccionados = {}) {
  const out = [];
  Object.entries(gruposSeleccionados || {}).forEach(([codigo, numero]) => {
    if (numero === null || numero === undefined) return;
    const m = materias.find((x) => String(x.codigo) === String(codigo));
    const g = m?.grupos?.find((x) => String(x.numero) === String(numero));
    if (!m || !g) return;
    out.push({
      codigoMateria: m.codigo,
      nombreMateria: m.nombre,
      numeroGrupo: g.numero,
      horarios: g.horarios || [],
      profesor: g.profesor,
      cupoDisponible: g.cupoDisponible,
    });
  });
  return out;
}

/** Todo lo que se dibuja en la semana para el modo y la opción actuales. */
export function buildEvents({
  mode,
  materias,
  gruposSeleccionados,
  horarios,
  index,
  blocks,
  preview,
}) {
  const groups =
    mode === "manual"
      ? manualGroups(materias, gruposSeleccionados)
      : horarios?.[index]?.grupos || [];
  const events = groups.flatMap((g) => groupEvents(g));
  (blocks || [])
    .filter((b) => blockVisible(b, mode, index))
    .forEach((b) => events.push(blockToEvent(b)));
  if (mode === "manual" && preview) {
    events.push(...groupEvents(preview, "preview"));
  }
  return events;
}

/* ---------- Choques ---------- */

const overlaps = (a, b) => a.dia === b.dia && a.inicio < b.fin && b.inicio < a.fin;

function slotsOf(grupo) {
  return (grupo.horarios || []).flatMap((h) =>
    (h.dias || []).map((dia) => ({
      dia: normalizeDay(dia),
      inicio: Number(h.horaInicio),
      fin: Number(h.horaFin),
    })),
  );
}

/**
 * Devuelve el nombre de lo que choca con `grupo` (otra materia o un bloque) o null.
 * `events` son los eventos actuales; se ignoran los de la misma materia.
 */
export function conflictFor(grupo, codigoMateria, events) {
  const mine = slotsOf(grupo);
  const other = events.find(
    (e) =>
      e.kind !== "preview" &&
      String(e.codigo) !== String(codigoMateria) &&
      mine.some((s) => overlaps(s, e)),
  );
  return other ? other.nombre : null;
}

/**
 * Huecos donde se puede soltar una materia arrastrada: cada clase de cada grupo
 * disponible (con cupo y sin choques). Clases idénticas de varios grupos se agrupan.
 */
export function dropSlotsFor(materia, events) {
  const map = new Map();
  (materia?.grupos || []).forEach((g) => {
    if (!(g.cupoDisponible > 0)) return;
    if (conflictFor(g, materia.codigo, events)) return;
    slotsOf(g).forEach((s) => {
      const key = `${s.dia}-${s.inicio}-${s.fin}`;
      const slot = map.get(key) || { key, ...s, color: subjectColor(materia.codigo), grupos: [] };
      slot.grupos.push(g);
      map.set(key, slot);
    });
  });
  return [...map.values()];
}

/** "Lun y Mié · 7:00–9:00" a partir de los horarios de un grupo. */
export function summarizeGroup(grupo) {
  const short = {
    Lunes: "Lun",
    Martes: "Mar",
    Miércoles: "Mié",
    Jueves: "Jue",
    Viernes: "Vie",
    Sábado: "Sáb",
    Domingo: "Dom",
  };
  const slots = (grupo.horarios || []).filter(validSlot);
  if (!slots.length) return "Sin día ni hora";
  return slots
    .map((h) => {
      const dias = (h.dias || [])
        .map(normalizeDay)
        .map((d) => short[d] || d)
        .join(" y ");
      return `${dias} ${h.horaInicio}:00–${h.horaFin}:00`;
    })
    .join(" · ");
}
