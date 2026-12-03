import { useSyncExternalStore } from "react";

/** ¿Cumple la pantalla la media query? Se actualiza al cambiar el tamaño. */
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Teléfono: semana de un día a la vez y miniatura flotante. */
export const PHONE_QUERY = "(max-width: 767px)";
