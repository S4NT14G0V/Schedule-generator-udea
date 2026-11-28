import { createContext } from "react";

/*
 * ¿El panel morph que contiene esto ya terminó de crecer? Fuera de un morph siempre es true.
 * Las piezas con `layoutId` propio dentro de un panel (ej. el indicador de SegmentedControl)
 * solo deben activarlo cuando el panel ya llegó: mientras crece, framer las colocaría en su
 * posición final en pantalla en lugar de dejarlas moverse con el panel.
 */
export const MorphSettledContext = createContext(true);
