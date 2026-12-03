import { normalizeDay } from "@/utils/days.js";
/* Paleta de materias: colores del sistema de Apple. El color identifica a la
 * materia; nunca se usa para texto largo, solo para la barra y el fondo suave. */
export const SUBJECT_COLORS = [
  "#007aff", // azul
  "#34c759", // verde
  "#5856d6", // índigo
  "#ff9500", // naranja
  "#ff2d55", // rosa
  "#30b0c7", // turquesa
  "#af52de", // morado
  "#a2845e", // marrón
  "#ff3b30", // rojo
  "#00c7be", // menta
];

/** Color estable por código de materia (no cambia al agregar o quitar otras). */
export function subjectColor(code) {
  const str = String(code ?? "").trim();
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return SUBJECT_COLORS[Math.abs(hash) % SUBJECT_COLORS.length];
}

export { DAYS } from "@/utils/days.js";
export const DAY_SHORT = {
  Lunes: "Lun",
  Martes: "Mar",
  Miércoles: "Mié",
  Jueves: "Jue",
  Viernes: "Vie",
  Sábado: "Sáb",
  Domingo: "Dom",
};

/** 7 → "7:00", 13.5 → "1:30 p. m." en formato corto de 12 h. */
export function formatHour(value, { withPeriod = false } = {}) {
  const h = Math.floor(value);
  const m = Math.round((value - h) * 60);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const base = `${h12}:${String(m).padStart(2, "0")}`;
  if (!withPeriod) return base;
  return `${base} ${h < 12 ? "a. m." : "p. m."}`;
}

/** Quita prefijos redundantes del aula ("Bloque 19-102" → "19-102"). */
export function formatRoom(aula) {
  if (!aula || typeof aula !== "string") return "";
  const t = aula.trim();
  if (/(?:ingenia|ude@|virtual|en\s*l[ií]nea|teams|zoom|meet)/i.test(t)) return "Virtual";
  return t
    .replace(/^bloque\s+/i, "")
    .replace(/\blaboratorios?\b/gi, "Lab")
    .replace(/\s{2,}/g, " ");
}

/** Convierte grupos de un horario en eventos planos por día. */
export function toEvents(grupos = []) {
  const events = [];
  grupos.forEach((g) => {
    (g.horarios || []).forEach((h, hi) => {
      (h.dias || []).map(normalizeDay).forEach((dia) => {
        events.push({
          key: `${g.codigoMateria}-${g.numeroGrupo}-${hi}-${dia}`,
          codigo: g.codigoMateria,
          nombre: g.nombreMateria,
          grupo: g.numeroGrupo,
          profesor: g.profesor,
          dia,
          inicio: Number(h.horaInicio),
          fin: Number(h.horaFin),
          aula: h.aula,
        });
      });
    });
  });
  return events;
}
