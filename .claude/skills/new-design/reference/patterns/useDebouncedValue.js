import { useEffect, useState } from "react";

/** Valor que solo se actualiza cuando deja de cambiar durante `ms` (ej. una búsqueda). */
export function useDebouncedValue(value, ms) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}
