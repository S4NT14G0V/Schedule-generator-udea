/*
 * Días de la semana con su nombre canónico (con tilde, como los muestra la semana).
 * Los datos llegan a veces sin tilde o con otras mayúsculas ("Sabado", "MIERCOLES"): sin
 * normalizar, esas clases no caían en ninguna columna de la semana y no se dibujaban, y el
 * generador no veía choques entre "Sabado" y "Sábado".
 */
export const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

const strip = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();

const BY_KEY = Object.fromEntries(DAYS.map((d) => [strip(d), d]));

/** "Sabado", "sábado", "SABADO" → "Sábado". Si no lo reconoce, lo devuelve igual. */
export function normalizeDay(day) {
  return BY_KEY[strip(day)] ?? day;
}
