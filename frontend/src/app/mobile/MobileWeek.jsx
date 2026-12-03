import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { DAYS, DAY_SHORT, WeekGrid, cx } from "@/design";

/* Lunes a sábado siempre; el domingo solo si tiene algo. */
function visibleDays(events) {
  const hasSunday = events.some((e) => e.dia === "Domingo");
  return DAYS.slice(0, hasSunday ? 7 : 6);
}

/** Día inicial: hoy si se ve; si no, el primero con clases; si no, el lunes. */
function initialDay(days, events) {
  const today = DAYS[(new Date().getDay() + 6) % 7];
  if (days.includes(today)) return today;
  return days.find((d) => events.some((e) => e.dia === d)) || days[0];
}

/**
 * Pestañas de días: un indicador que se desliza a la activa y un punto en los días con
 * clases. Mismo alto y forma que un control segmentado.
 */
function DayTabs({ days, value, onChange, busy }) {
  const id = useId();
  return (
    <div
      role="tablist"
      aria-label="Día"
      className="relative flex rounded-full bg-surface-muted p-[3px]"
    >
      {days.map((d) => {
        const selected = d === value;
        return (
          <button
            key={d}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-label={d}
            onClick={() => onChange(d)}
            className={cx(
              "relative flex h-11 flex-1 flex-col items-center justify-center rounded-full text-[13px] font-medium",
              selected ? "text-foreground" : "text-text-muted",
            )}
          >
            {selected && (
              <motion.span
                layoutId={`day-${id}`}
                layoutDependency={value}
                transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
                className="absolute inset-0 rounded-full bg-background shadow-[var(--shadow-raised)] dark:bg-[#3a3a3c]"
              />
            )}
            <span className="relative">{DAY_SHORT[d]}</span>
            <span
              aria-hidden="true"
              className={cx(
                "relative mt-0.5 size-1 rounded-full",
                busy.has(d) ? "bg-brand" : "bg-transparent",
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

const SWIPE_DISTANCE = 60; // px para cambiar de día
const SWIPE_VELOCITY = 0.4; // px/ms (un gesto rápido y corto también cuenta)
const LOCK_AFTER = 14; // px antes de decidir si el gesto es horizontal o vertical (evita comer toques)
const EDGE_RESISTANCE = 0.3; // en el primer o último día, el arrastre cede poco
const SLIDE = { type: "spring", bounce: 0, duration: 0.3 };

/**
 * La semana en un teléfono: pestañas de días arriba y un día a la vez debajo, como un
 * carrusel. Los días están uno al lado del otro; al deslizar, la tira sigue al dedo y el día
 * siguiente va entrando desde el otro lado. Al soltar, termina de pasar (distancia o
 * velocidad) o vuelve con un resorte. Tocar una pestaña desliza la tira hasta ese día.
 *
 * - Eventos de puntero propios (no el arrastre de framer): tras ~10 px decide la dirección;
 *   si es vertical, lo deja al desplazamiento nativo. Cada día lleva `touch-action: pan-y`
 *   en su contenedor que se desplaza, así el navegador no se queda con el gesto horizontal.
 * - Solo cuentan los gestos que empiezan dentro de la semana: los del detalle de una clase
 *   (un portal, cuyos eventos de React igual suben hasta aquí) no la mueven.
 * - El toque que llega al final de un deslizamiento se descarta (no abre una clase).
 */
export function MobileWeek({ events, openKey, onOpenKeyChange, renderDetail, className }) {
  const days = useMemo(() => visibleDays(events), [events]);
  const busy = useMemo(
    () => new Set(events.filter((e) => e.kind !== "preview").map((e) => e.dia)),
    [events],
  );
  const [day, setDay] = useState(() => initialDay(days, events));
  const current = days.includes(day) ? day : days[0];
  const index = days.indexOf(current);

  const viewport = useRef(null);
  // Posición de la tira en días (2.4 = entre el miércoles y el jueves). Los días nunca se
  // recolocan: cambiar de día solo desliza la tira, así no hay un cuadro en que el DOM ya
  // cambió y la transformación todavía no (se veía como un rebote al terminar).
  const pos = useMotionValue(index);
  // La tira es un div normal, no un motion.div: framer quita la transformación de los
  // motion.div de arriba al medir, y el morph de una clase salía desde el lunes (fuera de
  // la pantalla). Aquí la transformación se pone a mano en cada cambio de `pos`.
  // Sin `style` en el JSX (React lo pisaría a mitad del deslizamiento); useLayoutEffect
  // para que el primer cuadro ya tenga la posición.
  const strip = useRef(null);
  useLayoutEffect(() => {
    const paint = (v) => {
      if (strip.current) strip.current.style.transform = `translateX(${-v * 100}%)`;
    };
    paint(pos.get());
    return pos.on("change", paint);
  }, [pos]);
  const gesture = useRef(null);
  const width = () => viewport.current?.clientWidth || window.innerWidth;

  useEffect(() => {
    if (!gesture.current) animate(pos, index, SLIDE);
  }, [index, pos]);

  /** Pasa a `next`; si ya es el día actual, la tira vuelve a él. */
  const go = (next) => {
    if (days.indexOf(next) < 0) return;
    if (next === current) animate(pos, index, SLIDE);
    else setDay(next);
  };

  const onPointerDown = (e) => {
    if (!e.currentTarget.contains(e.target)) return; // p. ej. el detalle de una clase
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pos.stop();
    const g = { x0: e.clientX, y0: e.clientY, t0: performance.now(), base: pos.get(), axis: null };
    gesture.current = g;
    const offset = (dx) => {
      const atEdge = (dx > 0 && index === 0) || (dx < 0 && index === days.length - 1);
      return atEdge ? dx * EDGE_RESISTANCE : dx;
    };
    const move = (ev) => {
      if (gesture.current !== g) return;
      const dx = ev.clientX - g.x0;
      const dy = ev.clientY - g.y0;
      if (!g.axis) {
        if (Math.abs(dx) < LOCK_AFTER && Math.abs(dy) < LOCK_AFTER) return;
        g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      }
      if (g.axis === "x") pos.set(g.base - offset(dx) / width());
    };
    const end = (ev) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (gesture.current !== g) return;
      gesture.current = null;
      if (g.axis !== "x") {
        if (pos.get() !== index) animate(pos, index, SLIDE);
        return;
      }
      // Que este gesto no termine abriendo el detalle de una clase.
      const swallow = (c) => c.stopPropagation();
      window.addEventListener("click", swallow, { capture: true, once: true });
      // Si el navegador no manda ese clic (lo normal con el dedo), no se come el siguiente.
      setTimeout(() => window.removeEventListener("click", swallow, true), 80);
      const dx = ev.clientX - g.x0;
      const velocity = dx / Math.max(1, performance.now() - g.t0);
      const dir =
        dx < -SWIPE_DISTANCE || velocity < -SWIPE_VELOCITY
          ? 1
          : dx > SWIPE_DISTANCE || velocity > SWIPE_VELOCITY
            ? -1
            : 0;
      const target = dir ? days[index + dir] : null;
      go(target || current);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  return (
    <div className={cx("flex min-h-0 flex-col", className)}>
      <div className="px-4 pb-3">
        <DayTabs days={days} value={current} onChange={(d) => go(d)} busy={busy} />
      </div>
      <div
        ref={viewport}
        onPointerDown={onPointerDown}
        className="relative min-h-0 flex-1 overflow-hidden"
      >
        <div ref={strip} className="absolute inset-0">
          {days.map((d, i) => (
            <div
              key={d}
              aria-hidden={d !== current}
              inert={d !== current}
              className="absolute inset-y-0 flex w-full flex-col"
              style={{ left: `${i * 100}%` }}
            >
              <WeekGrid
                events={events}
                days={[d]}
                showDayHeader={false}
                fill
                dayLines={false}
                tone="page"
                // touch-pan-y en el contenedor que se desplaza (el más cercano al dedo): el
                // navegador solo se queda con el gesto vertical y deja el horizontal al
                // cambio de día. Con el valor por defecto, cancelaba el deslizamiento.
                className="min-h-0 flex-1 touch-pan-y px-3 pb-4 pt-2"
                openKey={openKey}
                onOpenKeyChange={onOpenKeyChange}
                renderDetail={renderDetail}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MobileWeek;
