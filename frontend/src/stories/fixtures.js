/* Datos de ejemplo para las historias (salen del mock del proyecto). */
import { MOCK_DATA } from "@/data/materias.mock.js";
import { HorariosService } from "@/services/horarios.service.js";

export const materias = MOCK_DATA.materias;
export const programa = MOCK_DATA.programa;
export const semestre = MOCK_DATA.semestre;

export const seleccion = Object.fromEntries(materias.slice(0, 4).map((m) => [m.codigo, true]));

export const horarios = HorariosService._generarHorariosMock(materias, Object.keys(seleccion), {
  horaMinima: 6,
});

export const facultades = [
  { value: "ING", label: "Facultad de Ingeniería" },
  { value: "MED", label: "Facultad de Medicina" },
  { value: "CEX", label: "Facultad de Ciencias Exactas y Naturales" },
];

export const programas = [
  { value: "504", label: "Ingeniería de Sistemas" },
  { value: "505", label: "Ingeniería Industrial" },
  { value: "506", label: "Ingeniería Electrónica" },
];
