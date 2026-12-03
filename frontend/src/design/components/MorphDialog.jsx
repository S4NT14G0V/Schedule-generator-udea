import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, motion } from "framer-motion";
import { cx } from "../cx.js";
import { IconClose } from "../icons.jsx";
import { MorphSettledContext } from "./morphState.js";

const MorphContext = createContext(null);
/* true dentro del botón: MorphFade se comporta distinto ahí. */
const InTriggerContext = createContext(false);
/* Morph ágil al estilo Apple: se ve de dónde nace el panel sin sentirse lento. */
const morphTransition = { type: "spring", bounce: 0.06, duration: 0.32 };
/* El resto del contenido aparece solo con opacidad, casi de inmediato. */
const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { delay: 0.05, duration: 0.16 } },
  exit: { opacity: 0, transition: { duration: 0.06 } },
};
const SETTLE_FALLBACK_MS = 180;
const RETURN_MS = 150;

function useMorph() {
  const ctx = useContext(MorphContext);
  if (!ctx) throw new Error("MorphDialog.* debe usarse dentro de <MorphDialog>");
  return ctx;
}

/**
 * Modal que nace del botón que lo abre (guía §6).
 * El botón y la caja del modal comparten `layoutId`; el contenido aparece solo con opacidad.
 *
 * El título del botón (`MorphDialogTitle`) viaja y se convierte en el título del modal.
 *
 *   <MorphDialog>
 *     <MorphDialogTrigger><MorphDialogTitle>Ajustes</MorphDialogTitle></MorphDialogTrigger>
 *     <MorphDialogContent title="Ajustes">…</MorphDialogContent>
 *   </MorphDialog>
 */
export function MorphDialog({ open: openProp, onOpenChange, children }) {
  const [openState, setOpenState] = useState(false);
  const controlled = openProp !== undefined;
  const open = controlled ? openProp : openState;
  const id = useId();
  const triggerRef = useRef(null);
  const [sharedTitle, setSharedTitle] = useState(false);
  const [anchor, setAnchor] = useState(null); // rect del botón al abrir
  const [settled, setSettled] = useState(false); // el panel ya terminó de crecer
  // El botón está volviendo a su sitio tras cerrar: lo que no viaja sigue oculto.
  const [returning, setReturning] = useState(false);
  const returnTimer = useRef(null);
  const settleTimer = useRef(null);

  // onOpenChange suele ser una función nueva en cada render. La guardamos en un ref para
  // que setOpen sea estable: si cambiara, el efecto del panel se re-ejecutaría al escribir
  // y movería el foco fuera del input.
  const onOpenChangeRef = useRef(onOpenChange);
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  });

  // Libera MorphSettledGate rápido (aunque la cola del resorte tarde más) para no comerse toques.
  useEffect(() => {
    clearTimeout(settleTimer.current);
    if (!open) return undefined;
    settleTimer.current = setTimeout(() => setSettled(true), SETTLE_FALLBACK_MS);
    return () => clearTimeout(settleTimer.current);
  }, [open]);

  useEffect(
    () => () => {
      clearTimeout(returnTimer.current);
      clearTimeout(settleTimer.current);
    },
    [],
  );

  const setOpen = useCallback(
    (next) => {
      if (!controlled) setOpenState(next);
      if (!next) {
        setSettled(false);
        setReturning(true);
        // Fin del regreso: cuando el morph de cierre ya casi llegó a su sitio.
        clearTimeout(returnTimer.current);
        returnTimer.current = setTimeout(() => setReturning(false), RETURN_MS);
      }
      onOpenChangeRef.current?.(next);
    },
    [controlled],
  );

  const value = useMemo(
    () => ({
      open,
      setOpen,
      id,
      triggerRef,
      sharedTitle,
      setSharedTitle,
      anchor,
      setAnchor,
      settled,
      setSettled,
      returning,
      setReturning,
    }),
    [open, setOpen, id, sharedTitle, anchor, settled, returning],
  );
  return <MorphContext.Provider value={value}>{children}</MorphContext.Provider>;
}

/**
 * Botón que abre el modal. `unstyled` quita el fondo gris por defecto para
 * usarlo sobre cualquier superficie (ej. un bloque del horario).
 */
export function MorphDialogTrigger({
  radius = 26,
  unstyled = false,
  className,
  style,
  children,
  ...props
}) {
  const { open, setOpen, id, triggerRef, setAnchor, setReturning } = useMorph();
  return (
    <motion.button
      ref={triggerRef}
      type="button"
      layoutId={`morph-${id}`}
      layoutDependency={open ? "trigger-open" : "trigger-closed"}
      onLayoutAnimationComplete={() => !open && setReturning(false)}
      transition={morphTransition}
      style={{ borderRadius: radius, ...style }}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={(e) => {
        const el = e.currentTarget;
        const r = el.getBoundingClientRect();
        // En teléfono el arrastre no transforma el panel en su botón: ahorra getComputedStyle.
        const look = window.matchMedia(PHONE_QUERY).matches ? null : readTriggerLook(el, r);
        setAnchor({
          ...look,
          top: r.top,
          right: r.right,
          left: r.left,
          bottom: r.bottom,
        });
        setOpen(true);
      }}
      className={cx(
        !unstyled && "inline-flex items-center gap-2 bg-surface-muted text-foreground",
        open && "pointer-events-none opacity-0",
        className,
      )}
      {...props}
    >
      <InTriggerContext.Provider value={true}>{children}</InTriggerContext.Provider>
    </motion.button>
  );
}

/**
 * Aspecto del botón al abrir (radio, relleno y letra del título). Lo usa el arrastre
 * para que el panel, al acercarse, se vea como el botón y no solo tenga su tamaño.
 */
function readTriggerLook(el, rect) {
  const cs = getComputedStyle(el);
  const title = el.querySelector("[data-morph-title]");
  const ts = title && getComputedStyle(title);
  const r = rect || el.getBoundingClientRect();
  const tr = title?.getBoundingClientRect();
  return {
    // Dónde está el título dentro del botón: el panel lleva el suyo hasta ahí.
    titleOff: tr ? [tr.left - r.left, tr.top - r.top] : null,
    radius: parseFloat(cs.borderTopLeftRadius) || 0,
    pad: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(parseFloat),
    font: ts ? fontOf(ts) : null,
    // Solo el color puesto en el propio botón (ej. el tinte de una clase). El de las clases
    // de Tailwind sería el gris del hover, porque al hacer clic el cursor está encima.
    bg: el.style.backgroundColor || null,
  };
}

function fontOf(cs) {
  return [parseFloat(cs.fontSize), parseFloat(cs.fontWeight), parseFloat(cs.letterSpacing) || 0];
}

/** Multiplica la opacidad de cada color de una sombra o fondo calculados por `k`. */
function scaleAlpha(value, k) {
  return value.replace(
    /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/g,
    (_, r, gr, b, a) => `rgba(${r}, ${gr}, ${b}, ${(a === undefined ? 1 : +a) * k})`,
  );
}

const lerp = (a, b, p) => a + (b - a) * p;

/** "rgb(…)", "rgba(…)" o "#rrggbb" → [r, g, b, a]. */
function toRgba(value) {
  const v = String(value || "").trim();
  if (v.startsWith("#") && v.length >= 7) {
    return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)).concat(1);
  }
  const n = v.match(/[\d.]+/g)?.map(Number) || [];
  return n.length >= 3 ? [n[0], n[1], n[2], n[3] ?? 1] : null;
}

/** Color con transparencia puesto sobre el fondo de la página → color opaco. */
function composite(color, page) {
  const [r, g, b, a] = color;
  return [0, 1, 2].map((i) => page[i] * (1 - a) + [r, g, b][i] * a).concat(1);
}

const rgba = (c) => `rgba(${c.map((x, i) => (i < 3 ? Math.round(x) : x)).join(", ")})`;

/** Colores de inicio y fin del fondo al arrastrar hacia un botón con color propio. */
function originColors(anchor, pcs) {
  const to = toRgba(anchor?.bg);
  if (!to || to[3] === 0) return {};
  const page =
    toRgba(getComputedStyle(document.body).backgroundColor) ||
    toRgba(getComputedStyle(document.documentElement).getPropertyValue("--background"));
  const from = toRgba(pcs.backgroundColor);
  if (!page || !from) return {};
  return { bgFrom: from, bgTo: composite(to, page) };
}

/**
 * Relleno del encabezado del panel que pone su título en la misma posición que el del botón
 * (arriba e izquierda). Abajo y a la derecha usa el relleno del botón.
 */
function titleTargetPad(anchor, panel, header, h2, hcs) {
  if (!anchor?.pad) return null;
  const pad0 = [hcs.paddingTop, hcs.paddingRight, hcs.paddingBottom, hcs.paddingLeft].map(
    parseFloat,
  );
  if (!anchor.titleOff || !h2) return anchor.pad;
  const pr = panel.getBoundingClientRect();
  const hr = h2.getBoundingClientRect();
  return [
    Math.max(0, pad0[0] + anchor.titleOff[1] - (hr.top - pr.top)),
    anchor.pad[1],
    anchor.pad[2],
    Math.max(0, pad0[3] + anchor.titleOff[0] - (hr.left - pr.left)),
  ];
}

/**
 * Texto que viaja entre el botón y el modal. Úsalo dentro de `MorphDialogTrigger`
 * con el mismo texto que el `title` de `MorphDialogContent`.
 */
/** Las piezas compartidas solo se miden al abrir/cerrar, no en cada render. */
function useSharedDependency() {
  const inTrigger = useContext(InTriggerContext);
  const { open } = useMorph();
  return `${inTrigger ? "trigger" : "panel"}-${open ? "open" : "closed"}`;
}

export function MorphDialogTitle({ className, children }) {
  const { id, setSharedTitle } = useMorph();
  const dependency = useSharedDependency();
  useLayoutEffect(() => {
    setSharedTitle(true);
    return () => setSharedTitle(false);
  }, [setSharedTitle]);
  return (
    <motion.span
      layoutId={`morph-${id}-title`}
      layoutDependency={dependency}
      transition={morphTransition}
      data-morph-title=""
      className={cx("inline-block", className)}
    >
      {children}
    </motion.span>
  );
}

/**
 * Pieza que viaja entre el botón y el modal (ej. el código de una materia).
 * Úsala con el mismo `name` y el mismo texto en los dos lados. En el modal,
 * colócala en `subtitle` (no en el cuerpo, que aparece con opacidad).
 * `onArrive` avisa cuando termina su viaje (en cualquier sentido): sirve para entregarle
 * el relevo a una gemela fija justo cuando llega, sin saltos (ver SubjectGroupsMorph).
 */
export function MorphShared({ name, onArrive, className, children }) {
  const { id } = useMorph();
  const dependency = useSharedDependency();
  return (
    <motion.span
      layoutId={`morph-${id}-${name}`}
      layoutDependency={dependency}
      transition={morphTransition}
      onLayoutAnimationComplete={onArrive}
      className={cx("inline-block", className)}
    >
      {children}
    </motion.span>
  );
}

/**
 * Lo que NO viaja. En el modal aparece solo con opacidad. En el botón se oculta al
 * abrir y reaparece con opacidad cuando el botón ya volvió a su sitio, para que no
 * se estire ni "entre desde abajo" durante el morph.
 */
export function MorphFade({ as = "span", className, children }) {
  const inTrigger = useContext(InTriggerContext);
  const { open, returning } = useMorph();
  const Comp = as === "div" ? motion.div : motion.span;
  if (inTrigger) {
    return (
      <Comp
        className={className}
        initial={false}
        animate={{ opacity: open || returning ? 0 : 1 }}
        transition={open || returning ? { duration: 0 } : { duration: 0.1 }}
      >
        {children}
      </Comp>
    );
  }
  return (
    <Comp className={cx(as === "span" && "inline-block", className)} {...fadeIn}>
      {children}
    </Comp>
  );
}

/**
 * Algo que acompaña al botón pero NO viaja con el morph (ej. un punto o una flecha
 * dibujados fuera del botón). Se oculta al abrir y reaparece cuando el morph de
 * cierre ya está terminando, sin moverse de su sitio.
 */
export function MorphAfterClose({ className, children }) {
  const { open, returning } = useMorph();
  const hidden = open || returning;
  return (
    <span
      aria-hidden="true"
      className={className}
      style={{
        opacity: hidden ? 0 : 1,
        // CSS y no motion: así no depende de que el hilo principal esté libre.
        transition: hidden ? "none" : "opacity 120ms ease-out",
      }}
    >
      {children}
    </span>
  );
}

/**
 * Contenido que no reacciona al cursor hasta que el panel termina de crecer.
 * Evita que una vista previa al pasar el mouse vuelva a renderizar todo en
 * mitad del morph (eso producía saltos).
 */
export function MorphSettledGate({ className, children }) {
  const { settled } = useMorph();
  return (
    <div className={className} style={{ pointerEvents: settled ? undefined : "none" }}>
      {children}
    </div>
  );
}

/** Posición del panel junto al botón; null si no cabe (entonces se centra). */
function sidePosition(anchor, width) {
  if (!anchor || typeof window === "undefined") return null;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const left = anchor.right + 12;
  if (left + width > vw - 16) return null;
  const minHeight = Math.min(360, vh - 32);
  let top = Math.max(16, anchor.top - 8);
  if (vh - top - 16 < minHeight) top = Math.max(16, vh - 16 - minHeight);
  return { left, top, width, maxHeight: vh - top - 16 };
}

/** Posición del panel debajo del botón, alineado a su borde derecho y dentro de la ventana. */
function belowPosition(anchor, width) {
  if (!anchor || typeof window === "undefined") return null;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.min(width, vw - 32);
  const left = Math.min(Math.max(16, anchor.right - w), vw - 16 - w);
  const top = anchor.bottom + 8;
  return { left, top, width: w, maxHeight: vh - top - 16 };
}

/** Progreso a partir del cual soltar cierra el panel. */
const DRAG_CLOSE_AT = 0.35;
/* Teléfono: el panel arrastrado no se convierte en su botón de origen. */
const PHONE_QUERY = "(max-width: 767px)";

/**
 * ¿A qué distancia del punto del botón (en la dirección u) deja el panel completo de tocar
 * el botón? Búsqueda binaria: con el punto agarrado sobre el botón siempre se tocan, y al
 * alejarse en línea recta dejan de tocarse una sola vez.
 */
function touchDistance(c, ux, uy) {
  const overlaps = (t) => {
    const left = c.tx + ux * t - c.fx * c.pw;
    const top = c.ty + uy * t - c.fy * c.ph;
    return left < c.tl + c.tw && left + c.pw > c.tl && top < c.tt + c.th && top + c.ph > c.tt;
  };
  let lo = 0;
  let hi = c.pw + c.ph + c.tw + c.th;
  for (let i = 0; i < 24; i += 1) {
    const mid = (lo + hi) / 2;
    if (overlaps(mid)) lo = mid;
    else hi = mid;
  }
  return lo;
}

/*
 * Borde de acento alrededor del botón de origen mientras arrastras: marca dónde soltar para
 * cerrar. Va en el portal, justo antes de la capa del panel (el panel lo tapa al pasar
 * encima). Aparece con el primer movimiento y se desvanece al soltar.
 */
function showOriginRing(c) {
  const layer = c.panel.closest("[data-drag-layer]");
  if (!layer?.parentElement) return null;
  const ring = document.createElement("div");
  ring.setAttribute("aria-hidden", "true");
  Object.assign(ring.style, {
    position: "fixed",
    left: `${c.tl - 3}px`,
    top: `${c.tt - 3}px`,
    width: `${c.tw + 6}px`,
    height: `${c.th + 6}px`,
    borderRadius: `${c.r1 + 3}px`,
    boxShadow: "0 0 0 2px var(--brand), 0 0 0 7px var(--brand-subtle)",
    opacity: "0",
    transition: "opacity 160ms ease-out",
    pointerEvents: "none",
  });
  layer.parentElement.insertBefore(ring, layer);
  requestAnimationFrame(() => {
    ring.style.opacity = "1";
  });
  return ring;
}

function hideOriginRing(ring) {
  if (!ring) return;
  ring.style.opacity = "0";
  setTimeout(() => ring.remove(), 200);
}

/** 0 sin tocar el botón; 1 con el punto agarrado sobre él (descontando el toque inicial). */
function touchProgress(c, rx, ry) {
  if (!c.hasOrigin) return 0;
  const dist = Math.hypot(rx, ry);
  if (dist < 0.5) return 1;
  const edge = touchDistance(c, rx / dist, ry / dist);
  const raw = edge > 0 ? Math.min(1, Math.max(0, 1 - dist / edge)) : 0;
  return c.s0 > 0 ? Math.max(0, (raw - c.s0) / (1 - c.s0)) : raw;
}

/**
 * Arrastrar el panel desde su encabezado.
 * - Mientras el panel (a tamaño completo) no toca el botón de origen, se mueve libre: puedes
 *   llevarlo a cualquier lado sin que cambie.
 * - Desde que su borde toca el botón (ej. la parte de abajo de un modal que bajas hacia su
 *   fila), se va convirtiendo en él: progreso p de 0 al tocar a 1 cuando el punto agarrado
 *   queda sobre el botón. Se encoge hasta su tamaño, se redondea como él, el contenido se
 *   desvanece y el origen lo atrae hasta quedar justo encima.
 * - Soltar con p ≥ DRAG_CLOSE_AT: se cierra y el morph de cierre sigue desde esa forma.
 *   Soltar tocando pero lejos: sale justo hasta dejar de tocar y recupera su forma. Soltar
 *   sin tocar: se queda donde está.
 * Si el panel ya toca el botón al empezar, el progreso se mide desde ahí (no salta).
 * Todo va por estilos directos en el DOM: nada re-renderiza durante el gesto.
 */
function useDragToOrigin({ enabled, open, panelRef, layerRef, anchor, onClose }) {
  const base = useRef({ x: 0, y: 0 }); // desplazamiento en reposo
  const g = useRef(null); // gesto en curso
  const back = useRef(null); // resorte de regreso

  useEffect(() => {
    if (open) base.current = { x: 0, y: 0 };
    return () => back.current?.stop();
  }, [open]);

  const apply = (dx, dy) => {
    const { v, pw, ph, tw, th, r0, r1, panel, bx, by, look, fx, fy, ax, ay } = g.current;
    // Del punto equivalente del botón al punto agarrado.
    const rx = dx - v.x;
    const ry = dy - v.y;
    const s = touchProgress(g.current, rx, ry);
    const p = s * s * (3 - 2 * s); // entra suave al tocar
    const w = pw + (tw - pw) * p;
    const h = ph + (th - ph) * p;
    // Atracción: el punto agarrado se acerca al del botón según p (con p = 1, encima).
    const ox = dx - rx * p;
    const oy = dy - ry * p;
    // Se encoge alrededor del punto agarrado: ese punto sigue bajo el puntero (si se
    // encogiera desde el centro, el encabezado se escaparía y el recorrido se vería curvo).
    layerRef.current.style.transform = `translate(${bx + ax + ox - fx * w}px, ${by + ay + oy - fy * h}px)`;
    panel.style.width = `${w}px`;
    panel.style.height = `${h}px`;
    panel.style.borderRadius = `${r0 + (r1 - r0) * p}px`;
    // Toma también el aspecto del botón: sin sombra, sin fondo (en el último tramo), con su
    // relleno y la letra de su título. Si no, encima de la fila se veía como otra tarjeta.
    panel.style.boxShadow = scaleAlpha(look.shadow, 1 - p);
    if (look.bgTo) {
      // El botón tiene color (ej. una clase): el panel pasa de su superficie a ese color.
      panel.style.backgroundColor = rgba(look.bgFrom.map((c, i) => lerp(c, look.bgTo[i], p)));
    } else {
      panel.style.backgroundColor = scaleAlpha(look.bg, 1 - Math.max(0, (p - 0.6) / 0.4));
    }
    if (look.header && look.pad) {
      look.header.style.padding = look.pad0
        .map((v0, i) => `${lerp(v0, look.pad[i], p)}px`)
        .join(" ");
    }
    if (look.h2 && look.font) {
      const [size, weight, spacing] = look.font0.map((v0, i) => lerp(v0, look.font[i], p));
      look.h2.style.fontSize = `${size}px`;
      look.h2.style.fontWeight = String(Math.round(weight));
      look.h2.style.letterSpacing = `${spacing}px`;
    }
    if (look.scroller) look.scroller.style.overflow = "hidden";
    // El velo oscuro (solo en modales centrados) se va con el progreso: cerca del origen la
    // página ya debe verse como cuando el modal está cerrado.
    if (look.veil) look.veil.style.opacity = String(1 - p);
    const fade = String(Math.max(0, 1 - p * 1.8));
    // Botón solo con ícono: no hay título donde caer, así que el título (y el subtítulo) se
    // van con el contenido y solo queda el ícono, que es lo que se convierte en el botón.
    if (look.titleBox) look.titleBox.style.opacity = fade;
    for (const el of panel.querySelectorAll("[data-drag-fade]")) el.style.opacity = fade;
    Object.assign(g.current, { p, dx, dy });
  };

  const restore = () => {
    const { panel, saved, look } = g.current;
    Object.assign(panel.style, saved);
    if (look.header) look.header.style.padding = look.savedHeader;
    if (look.h2) Object.assign(look.h2.style, look.savedH2);
    if (look.titleBox) look.titleBox.style.opacity = "";
    if (look.veil) look.veil.style.opacity = "";
    if (look.scroller) look.scroller.style.overflow = "";
    for (const el of panel.querySelectorAll("[data-drag-fade]")) el.style.opacity = "";
  };

  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest("button, a, input, textarea, select")) return;
    const panel = panelRef.current;
    if (!panel || !layerRef.current) return;
    back.current?.stop();
    if (g.current?.saved) restore();
    const pr = panel.getBoundingClientRect();
    // Modal centrado: lo centra flexbox, así que al encogerlo se movería solo. En el primer
    // arrastre se fija la capa donde está (sin el desplazamiento acumulado) y ya no se mueve.
    const layer = layerRef.current;
    if (getComputedStyle(panel).position !== "absolute" && !layer.dataset.pinned) {
      Object.assign(layer.style, {
        position: "fixed",
        left: `${pr.left - base.current.x}px`,
        top: `${pr.top - base.current.y}px`,
        width: `${pr.width}px`,
        display: "block",
      });
      layer.dataset.pinned = "1";
    }
    const header = e.currentTarget;
    const h2 = header.querySelector("h2");
    const pcs = getComputedStyle(panel);
    const hcs = getComputedStyle(header);
    const look = {
      shadow: pcs.boxShadow === "none" ? "" : pcs.boxShadow,
      bg: pcs.backgroundColor,
      ...originColors(anchor, pcs),
      // Sin barra de desplazamiento mientras se encoge.
      scroller: panel.querySelector(".overflow-y-auto"),
      header,
      h2,
      veil: layer.parentElement?.querySelector("[data-drag-veil]"),
      pad: titleTargetPad(anchor, panel, header, h2, hcs),
      pad0: [hcs.paddingTop, hcs.paddingRight, hcs.paddingBottom, hcs.paddingLeft].map(parseFloat),
      font: anchor?.font,
      font0: h2 ? fontOf(getComputedStyle(h2)) : null,
      savedHeader: header.style.padding,
      titleBox: !anchor?.font && h2 ? h2.parentElement : null,
      savedH2: h2
        ? {
            fontSize: h2.style.fontSize,
            fontWeight: h2.style.fontWeight,
            letterSpacing: h2.style.letterSpacing,
          }
        : null,
    };
    // El botón, medido al abrir: con el panel abierto, framer lo proyecta sobre el panel
    // y medirlo ahora daría el tamaño del panel.
    // En el teléfono no se convierte en su botón: siempre sigue siendo un modal y solo se
    // mueve (el origen suele quedar debajo del panel y cualquier arrastre lo encogía).
    const phone = window.matchMedia(PHONE_QUERY).matches;
    const tr =
      anchor && !phone
        ? { ...anchor, width: anchor.right - anchor.left, height: anchor.bottom - anchor.top }
        : null;
    // Punto agarrado, como fracción del panel, y su equivalente en el botón (el centro del
    // círculo de atracción).
    const fx = (e.clientX - pr.left) / pr.width;
    const fy = (e.clientY - pr.top) / pr.height;
    const v = tr
      ? { x: tr.left + fx * tr.width - e.clientX, y: tr.top + fy * tr.height - e.clientY }
      : { x: 0, y: 0 };
    g.current = {
      panel,
      v,
      hasOrigin: !!tr,
      tl: tr?.left ?? 0,
      tt: tr?.top ?? 0,
      // Punto del botón equivalente al agarrado (centro de la atracción).
      tx: e.clientX + v.x,
      ty: e.clientY + v.y,
      s0: 0,
      fx,
      fy,
      // Del punto agarrado a la esquina del panel en reposo (sin el desplazamiento acumulado).
      ax: e.clientX - pr.left,
      ay: e.clientY - pr.top,
      pw: pr.width,
      ph: pr.height,
      tw: tr?.width ?? pr.width,
      th: tr?.height ?? pr.height,
      r0: parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0,
      r1: tr ? (anchor.radius ?? 12) : 0,
      saved: {
        width: panel.style.width,
        height: panel.style.height,
        borderRadius: panel.style.borderRadius,
        boxShadow: panel.style.boxShadow,
        backgroundColor: panel.style.backgroundColor,
      },
      look,
      bx: base.current.x,
      by: base.current.y,
      x0: e.clientX,
      y0: e.clientY,
      active: true,
      p: 0,
      dx: 0,
      dy: 0,
    };
    // Si el panel ya toca el botón al empezar, el progreso arranca en 0 desde ahí.
    g.current.s0 = touchProgress(g.current, -v.x, -v.y);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e) => {
    const cur = g.current;
    if (!cur?.active) return;
    const dx = e.clientX - cur.x0;
    const dy = e.clientY - cur.y0;
    if (!cur.ring && cur.hasOrigin && Math.hypot(dx, dy) > 3) cur.ring = showOriginRing(cur);
    apply(dx, dy);
  };

  const onPointerUp = () => {
    const cur = g.current;
    if (!cur?.active) return;
    cur.active = false;
    hideOriginRing(cur.ring);
    cur.ring = null;
    if (cur.p >= DRAG_CLOSE_AT) {
      onClose();
      return;
    }
    // Sin tocar se queda donde está; tocando, sale justo hasta dejar de tocar.
    const from = { x: cur.dx, y: cur.dy };
    let to = from;
    if (cur.p > 0) {
      const rx = cur.dx - cur.v.x;
      const ry = cur.dy - cur.v.y;
      const dist = Math.hypot(rx, ry) || 1;
      const edge = touchDistance(cur, rx / dist, ry / dist) * (1 - cur.s0);
      to = { x: cur.v.x + (rx / dist) * edge, y: cur.v.y + (ry / dist) * edge };
    }
    base.current = { x: cur.bx + to.x, y: cur.by + to.y };
    const rest = base.current;
    back.current = animate(0, 1, {
      type: "spring",
      bounce: 0.15,
      duration: 0.4,
      onUpdate: (t) => apply(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t),
      onComplete: () => {
        restore();
        if (layerRef.current)
          layerRef.current.style.transform = `translate(${rest.x}px, ${rest.y}px)`;
        g.current = null;
      },
    });
  };

  return enabled
    ? {
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel: onPointerUp,
      }
    : {};
}

/**
 * Contenido del modal.
 * - `placement="center"` (por defecto): centrado con velo oscuro.
 * - `placement="side"`: popover a la derecha del botón, sin velo (ves la página mientras
 *   eliges); si no cabe, se centra.
 * - `placement="below"`: popover debajo del botón (buscadores, menús de la barra).
 * - `bare`: sin encabezado ni relleno; el contenido arma su propio diseño (ej. un buscador
 *   cuya lupa es la misma pieza que la del botón). Usa `label` como nombre accesible.
 * - `draggable` (activado por defecto en todo panel con encabezado): el encabezado arrastra
 *   el panel; cerca del botón de origen se va convirtiendo en él y, si lo sueltas encima, se
 *   cierra (ver useDragToOrigin). `draggable={false}` lo apaga. Sin botón de origen (un
 *   panel que se abre solo), solo se mueve.
 */
export function MorphDialogContent({
  title,
  subtitle,
  leading,
  label,
  bare = false,
  radius = 26,
  placement = "center",
  sideWidth = 360,
  draggable = true,
  className,
  style,
  children,
}) {
  const { open, setOpen, id, triggerRef, sharedTitle, anchor, settled, setSettled } = useMorph();
  const side =
    placement === "side"
      ? sidePosition(anchor, sideWidth)
      : placement === "below"
        ? belowPosition(anchor, sideWidth)
        : null;
  const panelRef = useRef(null);
  const layerRef = useRef(null);
  const dragHandlers = useDragToOrigin({
    enabled: draggable && !bare,
    open,
    panelRef,
    layerRef,
    anchor,
    onClose: () => setOpen(false),
  });
  const titleId = `${id}-title`;

  useEffect(() => {
    if (!open) return undefined;
    const trigger = triggerRef.current;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    // Enfoca el panel tras los primeros cuadros del morph salvo que el contenido ya haya
    // enfocado algo (ej. un input con autoFocus). En táctil evitamos robar foco innecesario.
    const t = setTimeout(() => {
      if (!panelRef.current?.contains(document.activeElement))
        panelRef.current?.focus({ preventScroll: true });
    }, 120);
    return () => {
      document.removeEventListener("keydown", onKey);
      clearTimeout(t);
      // Sin desplazar: el botón aún está a mitad del morph y el navegador movería la lista.
      trigger?.focus?.({ preventScroll: true });
    };
  }, [open, setOpen, triggerRef]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className={cx("fixed inset-0 z-[900]", !side && "flex items-center justify-center p-4")}
        >
          {/* El velo va dentro de una capa propia: al arrastrar el panel hacia su origen, el
              arrastre baja la opacidad de la capa y la animación de salida del velo sigue
              funcionando por dentro sin saltos. */}
          <div data-drag-veil className="absolute inset-0">
            <motion.div
              className={cx("absolute inset-0", !side && "bg-overlay")}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setOpen(false)}
            />
          </div>
          {/* Capa que lleva el desplazamiento del arrastre. No es de motion: el morph mide
              el panel con este desplazamiento incluido y el cierre parte desde ahí. */}
          <div
            ref={layerRef}
            data-drag-layer=""
            className={cx(
              "pointer-events-none",
              side ? "absolute inset-0" : "relative flex w-full justify-center",
            )}
          >
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={title && !bare ? titleId : undefined}
              aria-label={bare || !title ? label : undefined}
              tabIndex={-1}
              layoutId={`morph-${id}`}
              layoutDependency={open ? "panel-open" : "panel-closed"}
              transition={morphTransition}
              onLayoutAnimationComplete={() => open && setSettled(true)}
              style={{
                borderRadius: radius,
                willChange: "transform",
                ...(side ? { position: "absolute", ...side } : null),
                ...style,
              }}
              className={cx(
                "pointer-events-auto relative flex max-h-[calc(100dvh-2rem)] w-full flex-col",
                !side && "max-w-[440px]",
                "overflow-hidden bg-surface-raised text-foreground shadow-[var(--shadow-floating)] outline-none",
                className,
              )}
            >
              <MorphSettledContext.Provider value={settled}>
                {bare && children}
                {!bare && title && (
                  <header
                    {...dragHandlers}
                    className={cx(
                      "flex items-center justify-between gap-4 px-6 pb-2 pt-5",
                      draggable && "cursor-grab touch-none select-none active:cursor-grabbing",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {leading}
                      <div className="min-w-0">
                        <h2 id={titleId} className="text-[17px] font-semibold tracking-tight">
                          {sharedTitle ? (
                            // Mismo layoutId que el título del botón: el texto viaja de uno al otro.
                            <motion.span
                              layoutId={`morph-${id}-title`}
                              layoutDependency={open ? "panel-open" : "panel-closed"}
                              transition={morphTransition}
                              className="inline-block"
                            >
                              {title}
                            </motion.span>
                          ) : (
                            <motion.span className="inline-block" {...fadeIn}>
                              {title}
                            </motion.span>
                          )}
                        </h2>
                        {subtitle && (
                          <p className="mt-0.5 text-xs text-text-muted tabular-nums">{subtitle}</p>
                        )}
                      </div>
                    </div>
                    <motion.span className="inline-flex" {...fadeIn}>
                      <span data-drag-fade className="inline-flex">
                        <MorphDialogClose />
                      </span>
                    </motion.span>
                  </header>
                )}
                {!bare && (
                  <motion.div
                    className="scroll-soft min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-2"
                    {...fadeIn}
                  >
                    <div data-drag-fade>{children}</div>
                  </motion.div>
                )}
              </MorphSettledContext.Provider>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function MorphDialogClose({ className }) {
  const { setOpen } = useMorph();
  return (
    <button
      type="button"
      aria-label="Cerrar"
      onClick={() => setOpen(false)}
      className={cx(
        "inline-flex size-7 items-center justify-center rounded-full text-text-muted transition-colors hover:text-foreground",
        className,
      )}
    >
      <IconClose className="size-[18px]" strokeWidth="2" />
    </button>
  );
}

export default MorphDialog;
