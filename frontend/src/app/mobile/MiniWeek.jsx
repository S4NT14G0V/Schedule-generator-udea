import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue } from "framer-motion";
import { DAYS, subjectColor } from "@/design";

const CARD_W = 200;
const CARD_H = 168;
const MARGIN = 12;
/* Espacio libre abajo para el selector "Materias | Horario". */
const BOTTOM_SAFE = 84;
/* Distancia mínima para distinguir un arrastre de un toque con el dedo. */
const DRAG_THRESHOLD = 10;
/* Mismo rango que la semana: de 7 a 18 h, o más si alguna clase se sale. */
const MIN_START = 7;
const MIN_END = 18;

/**
 * Semana en miniatura: iniciales de los días y un bloque de color por clase, de 7 a 18 h (o
 * más si alguna clase se sale). Cada bloque se identifica por materia y por su orden dentro
 * de ella, así al cambiar de opción de horario los de la misma materia se deslizan a su
 * nuevo lugar en vez de desaparecer y aparecer otros.
 */
function MiniGrid({ classes }) {
  const days = DAYS.slice(0, classes.some((e) => e.dia === "Domingo") ? 7 : 6);
  const first = Math.min(MIN_START, ...classes.map((e) => Math.floor(e.inicio)));
  const last = Math.max(MIN_END, ...classes.map((e) => Math.ceil(e.fin)));
  const span = last - first;
  const seen = {};
  return (
    <>
      <span
        className="grid text-center text-[9px] font-medium text-text-muted"
        style={{ gridTemplateColumns: `repeat(${days.length}, 1fr)` }}
      >
        {days.map((d) => (
          <span key={d}>{d.slice(0, 1)}</span>
        ))}
      </span>
      <span
        className="relative grid min-h-0 flex-1 overflow-hidden rounded-[10px] bg-surface-muted"
        style={{
          gridTemplateColumns: `repeat(${days.length}, 1fr)`,
          gridTemplateRows: `repeat(${span}, 1fr)`,
        }}
      >
        <AnimatePresence initial={false}>
          {classes.map((e) => {
            const col = days.indexOf(e.dia);
            if (col < 0) return null;
            const id = e.codigo ?? e.key;
            seen[id] = (seen[id] || 0) + 1;
            const from = Math.max(0, e.inicio - first);
            const rows = Math.max(1, Math.min(span - from, e.fin - e.inicio));
            return (
              <motion.span
                key={`${id}-${seen[id]}`}
                layout
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                className="m-px rounded-[3px]"
                style={{
                  gridColumn: col + 1,
                  gridRow: `${from + 1} / span ${rows}`,
                  background: e.color || subjectColor(e.codigo),
                }}
              />
            );
          })}
        </AnimatePresence>
      </span>
    </>
  );
}

const PEEK_FOR = 2000; // ms que se ve la miniatura al cambiar de opción

/**
 * Modo automático en el teléfono: al pasar a otra opción de horario, sale unos segundos una
 * miniatura de la semana completa encima del selector, y sus bloques se deslizan de la
 * opción anterior a la nueva: ves qué cambió sin ir día por día. Tocarla la oculta.
 */
export function VersionPeek({ events, index, total, bottom = 140 }) {
  const classes = useMemo(() => events.filter((e) => e.kind !== "preview"), [events]);
  const [shown, setShown] = useState(false);
  const last = useRef(index);
  const timer = useRef(null);

  useEffect(() => {
    if (last.current === index) return undefined;
    last.current = index;
    if (total < 2) return undefined;
    // Mostrar desde el cambio de opción, que viene de un toque: no es un estado derivado.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShown(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown(false), PEEK_FOR);
    return undefined;
  }, [index, total]);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <AnimatePresence>
      {shown && classes.length > 0 && (
        <motion.button
          type="button"
          aria-label={`Opción ${index + 1} de ${total}. Ocultar vista previa`}
          onClick={() => setShown(false)}
          initial={{ opacity: 0, scale: 0.85, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 10, transition: { duration: 0.18 } }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
          style={{ bottom, width: 240, height: 176 }}
          className="fixed left-1/2 z-30 -ml-[120px] flex origin-bottom flex-col gap-2 rounded-[18px] bg-surface-raised p-2.5 text-left shadow-[var(--shadow-floating)] dark:bg-[#2c2c2e]"
        >
          <span className="flex items-baseline justify-between px-0.5">
            <span className="text-[13px] font-semibold tracking-tight text-foreground">
              Opción {index + 1}
            </span>
            <span className="text-[11px] text-text-muted tabular-nums">de {total}</span>
          </span>
          <MiniGrid classes={classes} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/**
 * Miniatura flotante de la semana en el teléfono, encima de la lista de materias.
 * - Aparece cuando hay al menos una clase y se va cuando no queda ninguna (resorte).
 * - Se arrastra por toda la pantalla (sin tapar el selector de abajo) y recuerda dónde la
 *   dejaste mientras usas la app.
 * - Tocarla (sin arrastrar) abre la semana completa.
 */
export function MiniWeek({ events, onOpen }) {
  const classes = useMemo(() => events.filter((e) => e.kind !== "preview"), [events]);
  const subjects = useMemo(
    () => new Set(classes.filter((e) => e.kind === "class").map((e) => e.codigo)).size,
    [classes],
  );
  // Posición como desplazamiento desde la esquina inferior derecha (persiste entre visitas
  // a la pestaña mientras la app está abierta).
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const suppressClick = useRef(false);

  const clampOffset = (nx, ny) => {
    const minX = Math.min(0, -(window.innerWidth - MARGIN * 2 - CARD_W - 4));
    const minY = Math.min(0, -(window.innerHeight - MARGIN - BOTTOM_SAFE - CARD_H - 4));
    return {
      x: Math.max(minX, Math.min(4, nx)),
      y: Math.max(minY, Math.min(4, ny)),
    };
  };

  // Eventos de puntero propios en lugar de `drag` de framer: con el dedo, un toque con 3 px
  // de temblor disparaba onDragStart y se comía el primer clic.
  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const x0 = e.clientX;
    const y0 = e.clientY;
    const bx = x.get();
    const by = y.get();
    let moved = false;

    const onMove = (ev) => {
      const dx = ev.clientX - x0;
      const dy = ev.clientY - y0;
      if (!moved) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        moved = true;
      }
      const next = clampOffset(bx + dx, by + dy);
      x.set(next.x);
      y.set(next.y);
    };

    const onEnd = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      if (moved) {
        suppressClick.current = true;
        setTimeout(() => {
          suppressClick.current = false;
        }, 80);
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
  };

  return (
    <AnimatePresence>
      {classes.length > 0 && (
        <motion.button
          type="button"
          aria-label={`Ver tu semana (${subjects} ${subjects === 1 ? "materia" : "materias"})`}
          onPointerDown={onPointerDown}
          onClick={() => {
            if (suppressClick.current) return;
            onOpen?.();
          }}
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.88, transition: { duration: 0.14 } }}
          transition={{ type: "spring", bounce: 0.15, duration: 0.32 }}
          whileTap={{ scale: 0.97 }}
          className="fixed z-30 flex touch-none select-none flex-col gap-2 rounded-[18px] bg-surface-raised p-2.5 text-left shadow-[var(--shadow-floating)] dark:bg-[#2c2c2e]"
          style={{
            x,
            y,
            width: CARD_W,
            height: CARD_H,
            right: MARGIN + 4,
            bottom: BOTTOM_SAFE + 4,
          }}
        >
          <span className="flex items-baseline justify-between px-0.5">
            <span className="text-[13px] font-semibold tracking-tight text-foreground">
              Tu semana
            </span>
            <span className="text-[11px] text-text-muted tabular-nums">
              {subjects} {subjects === 1 ? "materia" : "materias"}
            </span>
          </span>
          <MiniGrid classes={classes} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export default MiniWeek;
