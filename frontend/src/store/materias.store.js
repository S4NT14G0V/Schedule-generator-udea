import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createMateriasSlice } from "./slices/materias.slice.js";
import { createScheduleSlice } from "./slices/schedule.slice.js";
import { createUiSlice } from "./slices/ui.slice.js";

/**
 * Store global modularizado de la aplicación mediante Zustand slices.
 * Maneja datos académicos, generación de horarios, persistencia y estado visual.
 */
export const useMateriasStore = create(
  persist(
    (...a) => ({
      ...createMateriasSlice(...a),
      ...createScheduleSlice(...a),
      ...createUiSlice(...a),
    }),
    {
      name: "udea-schedule-store",
      // v1: arrastrar materias y crear bloques encendidos por defecto para todos (también
      // para quien los tenía apagados de antes). Después se respeta lo que cada uno elija.
      version: 1,
      migrate: (persisted, version) => {
        const p = persisted || {};
        if (version < 1) return { ...p, dragSubjects: true, dragBlocks: true };
        return p;
      },
      partialize: (state) => ({
        materias: state.materias,
        facultad: state.facultad,
        programa: state.programa,
        semestre: state.semestre,
        fecha: state.fecha,
        isLoaded: state.isLoaded,
        materiasSeleccionadas: state.materiasSeleccionadas,
        gruposSeleccionados: state.gruposSeleccionados,
        horariosGenerados: state.horariosGenerados,
        horarioActualIndex: state.horarioActualIndex,
        manualBlocks: state.manualBlocks,
        allowManualBlocks: state.allowManualBlocks,
        allowManualBlocksBySchedule: state.allowManualBlocksBySchedule,
        generationMode: state.generationMode,
        horaMinima: state.horaMinima,
        evitarHuecos: state.evitarHuecos,
        darkTheme: state.darkTheme,
        theme: state.theme,
        accent: state.accent,
        dragSubjects: state.dragSubjects,
        dragBlocks: state.dragBlocks,
      }),
      // Quien venía del diseño anterior con modo oscuro lo conserva.
      merge: (persisted, current) => {
        const p = persisted || {};
        return {
          ...current,
          ...p,
          theme: p.theme ?? (p.darkTheme ? "dark" : current.theme),
        };
      },
    },
  ),
);

export default useMateriasStore;
