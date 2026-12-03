import { forwardRef, memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cx } from "../cx.js";
import {
  MorphDialog,
  MorphDialogContent,
  MorphDialogTitle,
  MorphDialogTrigger,
  MorphFade,
} from "../components/MorphDialog.jsx";
import { DAYS, DAY_SHORT, formatHour, formatRoom, subjectColor, toEvents } from "./colors.js";

const HOUR_HEIGHT = 52;
/* Con `fill`, cada hora se estira para llenar el alto disponible, pero nunca baja de esto. */
const MIN_HOUR_HEIGHT = 40;
/* Espacio bajo la última línea para que su etiqueta (ej. 6 pm) no se corte. */
const BOTTOM_GUTTER = 12;

/** Color con transparencia en rgba() (compatible con la exportación a imagen). */
function tint(hex, alpha) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** Lista de datos de una clase (día, hora, aula…). */
export function EventDetails({ event }) {
  const rows = [
    ["Día", event.dia],
    [
      "Hora",
      `${formatHour(event.inicio, { withPeriod: true })} – ${formatHour(event.fin, { withPeriod: true })}`,
    ],
    event.aula !== undefined && ["Aula", event.aula || "—"],
    event.grupo != null && ["Grupo", event.grupo],
    event.profesor !== undefined && ["Docente", event.profesor || "Por asignar"],
    event.codigo && ["Código", event.codigo],
  ].filter(Boolean);
  return (
    <dl className="divide-y divide-border-subtle text-[15px]">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-baseline justify-between gap-6 py-2.5">
          <dt className="text-text-muted">{k}</dt>
          <dd className="text-right text-foreground tabular-nums">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/*
 * Vista previa de un grupo (contorno punteado) al pasar el cursor por él.
 * - Aparece con un fundido y crece apenas (97 % → 100 %); al irse, se desvanece.
 * - Las claves son por posición dentro del día (`preview-0`, `preview-1`…), no por grupo:
 *   al pasar de un grupo a otro, el bloque del mismo día se desliza a la nueva hora con un
 *   resorte en vez de desaparecer y aparecer otro. Si el grupo nuevo usa otros días, esos
 *   entran y salen con el fundido.
 * Anima `top`/`height` porque es un bloque pequeño posicionado en absoluto: con `layout`
 * el borde punteado se deformaría al escalar.
 */
const previewMove = { type: "spring", bounce: 0.15, duration: 0.35 };

function PreviewBlock({ event, top, height }) {
  const color = event.color || subjectColor(event.codigo);
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-1 rounded-[10px] border-[1.5px] border-dashed px-2.5 py-1.5"
      style={{ borderColor: color, background: tint(color, 0.08) }}
      initial={{ opacity: 0, scale: 0.97, top, height }}
      animate={{ opacity: 1, scale: 1, top, height }}
      exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12, ease: "easeOut" } }}
      transition={{
        top: previewMove,
        height: previewMove,
        opacity: { duration: 0.18, ease: "easeOut" },
        scale: { duration: 0.22, ease: [0.2, 0.8, 0.2, 1] },
      }}
    >
      <span className="line-clamp-2 text-[12px] font-semibold leading-tight text-text-secondary">
        {event.nombre}
      </span>
    </motion.div>
  );
}

function ClassBlock({ event, top, height, index, open, onOpenChange, renderDetail }) {
  const color = event.color || subjectColor(event.codigo);
  const compact = height < 64;
  const isBlock = event.kind === "block";

  return (
    <MorphDialog open={open} onOpenChange={onOpenChange}>
      <motion.div
        data-event
        className="absolute inset-x-1"
        style={{ top, height }}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.3) }}
      >
        <MorphDialogTrigger
          unstyled
          radius={10}
          aria-label={`${event.nombre}, ${event.dia} ${formatHour(event.inicio)} a ${formatHour(event.fin)}`}
          style={{ background: tint(color, isBlock ? 0.16 : 0.14) }}
          className="relative flex size-full flex-col overflow-hidden py-1.5 pl-3 pr-2 text-left transition-[filter] hover:brightness-[0.97] dark:hover:brightness-110"
        >
          <MorphFade className="absolute inset-y-1.5 left-1 flex">
            <span
              aria-hidden="true"
              className="w-[3px] rounded-full"
              style={{ background: color }}
            />
          </MorphFade>
          <span
            className={cx(
              "font-semibold leading-tight tracking-tight text-foreground",
              compact ? "line-clamp-1 text-xs" : "line-clamp-2 text-[13px]",
            )}
          >
            <MorphDialogTitle>{event.nombre}</MorphDialogTitle>
          </span>
          <MorphFade
            as="div"
            className="mt-0.5 truncate text-[11px] text-text-secondary tabular-nums"
          >
            {formatHour(event.inicio)}–{formatHour(event.fin)}
            {event.aula && !compact ? ` · ${formatRoom(event.aula)}` : ""}
          </MorphFade>
        </MorphDialogTrigger>
      </motion.div>

      <MorphDialogContent title={event.nombre} radius={24} draggable className="max-w-[380px]">
        {renderDetail ? (
          renderDetail(event, () => onOpenChange?.(false))
        ) : (
          <EventDetails event={event} />
        )}
      </MorphDialogContent>
    </MorphDialog>
  );
}

function DropSlot({ slot, top, height, onDrop }) {
  const [over, setOver] = useState(false);
  return (
    <div
      className="absolute inset-x-1 z-10 flex items-start rounded-[10px] border-[1.5px] border-dashed px-2.5 py-1.5 transition-[background-color,transform] duration-150"
      style={{
        top,
        height,
        borderColor: slot.color,
        background: tint(slot.color, over ? 0.24 : 0.08),
        transform: over ? "scale(1.02)" : undefined,
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
      }}
      onDragEnter={() => setOver(true)}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onDrop?.(slot);
      }}
    >
      <span className="pointer-events-none text-[11px] font-medium text-text-secondary">
        {slot.grupos.length === 1
          ? `Grupo ${slot.grupos[0].numero}`
          : `${slot.grupos.length} grupos`}
      </span>
    </div>
  );
}

/**
 * Vista semanal minimalista.
 *
 * - `events` (o `grupos` de un horario generado) son las clases a dibujar.
 *   Evento: { key, kind: "class" | "block" | "preview", nombre, dia, inicio, fin, … }
 * - `onCreateBlock({ dia, inicio, fin })`: si existe, arrastrar con el mouse sobre un
 *   espacio libre crea un bloque personal.
 * - `dropSlots` + `onDropSlot`: huecos resaltados donde soltar una materia arrastrada.
 * - `openKey` / `onOpenKeyChange`: controla qué detalle está abierto.
 * - `renderDetail(event, close)`: contenido del modal de detalle.
 * - `dayLines={false}`: sin líneas verticales entre días (solo las de cada hora).
 * - `days`: fija los días a mostrar (ej. uno solo en móvil); `showDayHeader={false}` oculta
 *   el encabezado de días (en móvil lo reemplazan las pestañas de días).
 * - `tone="page"`: mismo fondo que la página (cuando la semana va directo sobre ella, sin
 *   tarjeta). Por defecto `"raised"`, para ir dentro de una tarjeta. El fondo es opaco
 *   siempre porque la exportación a imagen lo necesita.
 * - `fill`: ocupa todo el alto y ancho de su contenedor; las horas se estiran para
 *   llenar el alto (mínimo 40 px por hora; si no caben, hay scroll).
 * - El ref apunta al contenido completo de la semana (útil para exportar).
 */
const WeekGridComponent = forwardRef(function WeekGrid(
  {
    events: eventsProp,
    grupos,
    minDays = 5,
    days: daysProp,
    showDayHeader = true,
    minStart = 7,
    minEnd = 18,
    onCreateBlock,
    dropSlots,
    onDropSlot,
    openKey: openKeyProp,
    onOpenKeyChange,
    renderDetail,
    fill = false,
    dayLines = true,
    tone = "raised",
    className,
  },
  ref,
) {
  const scrollRef = useRef(null);
  const headerRef = useRef(null);
  const [fillHeight, setFillHeight] = useState(null);
  const events = useMemo(() => eventsProp || toEvents(grupos), [eventsProp, grupos]);
  const [innerOpenKey, setInnerOpenKey] = useState(null);
  const openKey = openKeyProp !== undefined ? openKeyProp : innerOpenKey;
  const setOpenKey = onOpenKeyChange || setInnerOpenKey;
  const [draft, setDraft] = useState(null); // { dia, inicio, fin }
  const dragRef = useRef(null);

  const { days, start, end } = useMemo(() => {
    const all = [...events, ...(dropSlots || [])];
    const used = new Set(all.map((e) => e.dia));
    const visible = daysProp || DAYS.filter((d, i) => i < minDays || used.has(d));
    const s = Math.min(minStart, ...all.map((e) => Math.floor(e.inicio)));
    const f = Math.max(minEnd, ...all.map((e) => Math.ceil(e.fin)));
    return { days: visible, start: s, end: f };
  }, [events, dropSlots, minDays, minStart, minEnd, daysProp]);

  const hours = Array.from({ length: end - start }, (_, i) => start + i);

  // Con `fill`, mide el alto disponible y reparte las horas (en el callback del observer).
  useEffect(() => {
    if (!fill || !scrollRef.current) return undefined;
    const el = scrollRef.current;
    const measure = () => {
      const header = headerRef.current?.offsetHeight ?? 0;
      // clientHeight incluye el relleno del contenedor: sin descontarlo, el contenido
      // quedaba más alto que el espacio y aparecía la barra de desplazamiento sin motivo.
      const cs = getComputedStyle(el);
      const padding = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      // Reserva espacio abajo para la etiqueta de la última hora.
      setFillHeight(el.clientHeight - padding - header - BOTTOM_GUTTER);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    // También el encabezado de días: su alto cambia al cargar la fuente y, si no se vuelve
    // a medir, las horas quedan unos px más altas de lo que cabe (barra sin motivo).
    if (headerRef.current) ro.observe(headerRef.current);
    return () => ro.disconnect();
  }, [fill]);

  const HOUR =
    fill && fillHeight
      ? Math.max(MIN_HOUR_HEIGHT, Math.floor(fillHeight / (end - start)))
      : HOUR_HEIGHT;
  const columns = `52px repeat(${days.length}, minmax(92px, 1fr))`;

  /* ---- Crear bloques arrastrando sobre espacio libre ---- */
  const beginDraft = useCallback(
    (e, dia) => {
      if (!onCreateBlock || e.button !== 0 || e.pointerType === "touch") return;
      // Los modales viven en un portal, pero sus eventos suben por el árbol de React hasta
      // esta columna: un clic en el velo de un modal abierto no debe crear un bloque.
      if (!e.currentTarget.contains(e.target)) return;
      if (e.target.closest("[data-event]")) return;
      const col = e.currentTarget;
      const rect = col.getBoundingClientRect();
      const hourAt = (clientY) =>
        Math.max(start, Math.min(end - 1, start + Math.floor((clientY - rect.top) / HOUR)));
      const busy = events
        .filter((ev) => ev.dia === dia && ev.kind !== "preview")
        .map((ev) => [ev.inicio, ev.fin]);
      const isBusy = (h) => busy.some(([a, b]) => h + 0.5 > a && h + 0.5 < b);
      const origin = hourAt(e.clientY);
      if (isBusy(origin)) return;
      e.preventDefault();
      dragRef.current = { startY: e.clientY, moved: false };

      const update = (clientY) => {
        const target = hourAt(clientY);
        const dir = target >= origin ? 1 : -1;
        let reach = origin;
        while (reach !== target && !isBusy(reach + dir)) reach += dir;
        const from = Math.min(origin, reach);
        const to = Math.max(origin, reach) + 1;
        setDraft({ dia, inicio: from, fin: to });
      };

      const onMove = (ev) => {
        if (Math.abs(ev.clientY - dragRef.current.startY) > 6) dragRef.current.moved = true;
        if (dragRef.current.moved) update(ev.clientY);
      };
      const onUp = (ev) => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        const moved = dragRef.current?.moved;
        dragRef.current = null;
        setDraft(null);
        if (!moved) return;
        const target = hourAt(ev.clientY);
        const dir = target >= origin ? 1 : -1;
        let reach = origin;
        while (reach !== target && !isBusy(reach + dir)) reach += dir;
        onCreateBlock({ dia, inicio: Math.min(origin, reach), fin: Math.max(origin, reach) + 1 });
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    },
    [onCreateBlock, events, start, end, HOUR],
  );

  return (
    <div
      ref={scrollRef}
      className={cx("scroll-soft", fill ? "h-full overflow-auto" : "overflow-x-auto", className)}
    >
      <div
        ref={ref}
        className={cx(
          // Con un solo día (móvil) no hace falta ancho mínimo ni desplazamiento lateral.
          days.length > 1 && "min-w-[560px]",
          tone === "page" ? "bg-background" : "bg-surface-raised",
        )}
      >
        {/* Encabezado de días */}
        <div
          ref={headerRef}
          className={cx("grid pb-2", !showDayHeader && "hidden")}
          style={{ gridTemplateColumns: columns }}
        >
          <span />
          {days.map((d) => (
            <div key={d} className="px-1 text-center text-xs font-medium text-text-muted">
              <span className="sm:hidden">{DAY_SHORT[d]}</span>
              <span className="hidden sm:inline">{d}</span>
            </div>
          ))}
        </div>

        {/* Cuerpo */}
        <div
          className="relative grid"
          style={{ gridTemplateColumns: columns, paddingBottom: BOTTOM_GUTTER }}
        >
          <div>
            {hours.map((h) => (
              <div
                key={h}
                className="relative pr-2 text-right text-[11px] text-text-muted tabular-nums"
                style={{ height: HOUR }}
              >
                <span className="absolute -top-2 right-2 whitespace-nowrap">
                  {h % 12 === 0 ? 12 : h % 12}
                  <span className="ml-0.5 text-[9px] uppercase">{h < 12 ? "am" : "pm"}</span>
                </span>
              </div>
            ))}
            {/* Hora de cierre: la etiqueta de la línea final (ej. 6 pm). */}
            <div className="relative pr-2 text-right text-[11px] text-text-muted tabular-nums">
              <span className="absolute -top-2 right-2 whitespace-nowrap">
                {end % 12 === 0 ? 12 : end % 12}
                <span className="ml-0.5 text-[9px] uppercase">{end < 12 ? "am" : "pm"}</span>
              </span>
            </div>
          </div>

          {days.map((d) => {
            const dayEvents = events.filter((e) => e.dia === d && e.kind !== "preview");
            const dayPreviews = events
              .filter((e) => e.dia === d && e.kind === "preview")
              .sort((a, b) => a.inicio - b.inicio);
            const daySlots = (dropSlots || []).filter((s) => s.dia === d);
            return (
              <div
                key={d}
                onPointerDown={(e) => beginDraft(e, d)}
                className={cx(
                  "relative",
                  dayLines && "border-l border-border-subtle",
                  onCreateBlock && "cursor-crosshair select-none",
                )}
                style={{ height: hours.length * HOUR }}
              >
                {hours.map((h, i) => (
                  <div
                    key={h}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 border-t border-border-subtle"
                    style={{ top: i * HOUR }}
                  />
                ))}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 border-t border-border-subtle"
                  style={{ top: hours.length * HOUR }}
                />

                {dayEvents.map((e, i) => (
                  <ClassBlock
                    key={e.key}
                    event={e}
                    index={i}
                    top={(e.inicio - start) * HOUR + 2}
                    height={(e.fin - e.inicio) * HOUR - 4}
                    open={openKey === e.key}
                    onOpenChange={(next) => setOpenKey(next ? e.key : null)}
                    renderDetail={renderDetail}
                  />
                ))}

                <AnimatePresence initial={false}>
                  {dayPreviews.map((e, i) => (
                    <PreviewBlock
                      key={`preview-${i}`}
                      event={e}
                      top={(e.inicio - start) * HOUR + 2}
                      height={(e.fin - e.inicio) * HOUR - 4}
                    />
                  ))}
                </AnimatePresence>

                {daySlots.map((s) => (
                  <DropSlot
                    key={s.key}
                    slot={s}
                    onDrop={onDropSlot}
                    top={(s.inicio - start) * HOUR + 2}
                    height={(s.fin - s.inicio) * HOUR - 4}
                  />
                ))}

                {draft?.dia === d && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-1 rounded-[10px] border-[1.5px] border-dashed border-text-muted bg-hover px-2.5 py-1.5 text-[11px] font-medium text-text-secondary tabular-nums"
                    style={{
                      top: (draft.inicio - start) * HOUR + 2,
                      height: (draft.fin - draft.inicio) * HOUR - 4,
                    }}
                  >
                    {formatHour(draft.inicio)}–{formatHour(draft.fin)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});

export const WeekGrid = memo(WeekGridComponent);
export default WeekGrid;
