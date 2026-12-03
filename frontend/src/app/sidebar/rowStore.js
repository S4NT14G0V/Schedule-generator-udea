/*
 * Almacén mínimo para la lista de materias: qué fila está abierta, los eventos de la semana
 * (solo los lee la fila abierta), el grupo elegido de cada materia y las materias marcadas.
 * Cada fila se suscribe con useSyncExternalStore solo a lo suyo, así abrir, cerrar, elegir
 * un grupo o marcar una materia vuelve a dibujar esa fila, no la lista entera (196 motion.li
 * hacían tareas de ~110 ms y el morph se sentía trabado).
 */
export function createRowStore(initial = {}) {
  let state = { openCode: null, events: null, chosen: {}, selected: {}, ...initial };
  const listeners = new Set();
  const set = (patch) => {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  };
  return {
    get: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setEvents: (events) => set({ events }),
    setChosen: (chosen) => set({ chosen: chosen || {} }),
    setSelected: (selected) => set({ selected: selected || {} }),
    setOpen: (codigo, next) =>
      set({ openCode: next ? codigo : state.openCode === codigo ? null : state.openCode }),
  };
}
