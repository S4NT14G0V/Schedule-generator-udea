import { memo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cx } from "../cx.js";
import { IconChevronRight } from "../icons.jsx";
import {
  MorphDialog,
  MorphDialogContent,
  MorphDialogTitle,
  MorphDialogTrigger,
  MorphAfterClose,
  MorphSettledGate,
  MorphShared,
} from "../components/MorphDialog.jsx";
import { subjectColor } from "./colors.js";

/** Cuadro del grupo elegido: color de la materia con el número del grupo. */
function GroupSquare({ color, chosenGroup }) {
  return (
    <span
      className="flex size-8 items-center justify-center rounded-[9px] text-[15px] font-semibold text-white tabular-nums"
      style={{ background: color }}
    >
      <span aria-hidden="true">{chosenGroup}</span>
      <span className="sr-only">Grupo {chosenGroup}</span>
    </span>
  );
}

/*
 * Punto ↔ cuadro. Es el mismo elemento: un cuadro de 32 px que, como punto, se escala a
 * 0,25 con radio 16 px (un círculo de 8 px). Al elegir o quitar un grupo se anima entre
 * las dos formas. Espera a que el popover termine de cerrarse (va dentro de
 * MorphAfterClose, que lo muestra a los ~250 ms), así el cambio se ve en la fila.
 */
const SHAPE_DELAY = 0.16;
const shapeTransition = { delay: SHAPE_DELAY, type: "spring", bounce: 0.25, duration: 0.35 };

/*
 * Número del cuadro. Al cambiar de un grupo a otro, rueda: el actual sube y sale, el nuevo
 * entra desde abajo. Al pasar de punto a cuadro (o al revés) solo aparece o se va con
 * opacidad. `custom` (roll) le dice al número que sale cómo irse.
 */
const digitVariants = {
  enter: (roll) => (roll ? { y: "100%", opacity: 0 } : { y: 0, opacity: 0 }),
  shown: { y: 0, opacity: 1 },
  hidden: { y: 0, opacity: 0 },
  exit: (roll) => (roll ? { y: "-100%", opacity: 0 } : { opacity: 0 }),
};
const digitTransition = {
  delay: SHAPE_DELAY,
  y: { delay: SHAPE_DELAY, type: "spring", bounce: 0.2, duration: 0.4 },
  opacity: { delay: SHAPE_DELAY, duration: 0.18 },
};

function GroupIndicator({ color, chosenGroup }) {
  const chosen = chosenGroup != null;
  // Al quitar el grupo, el número sigue mientras el cuadro se encoge.
  const [lastGroup, setLastGroup] = useState(chosenGroup);
  // ¿El último cambio fue de un grupo a otro? Entonces el número rueda.
  const [prev, setPrev] = useState(chosenGroup);
  const [roll, setRoll] = useState(false);
  if (chosenGroup !== prev) {
    setRoll(prev != null && chosen);
    setPrev(chosenGroup);
  }
  if (chosen && chosenGroup !== lastGroup) setLastGroup(chosenGroup);
  const shown = chosen ? chosenGroup : lastGroup;

  return (
    <motion.span
      className="relative flex size-8 items-center justify-center overflow-hidden text-[15px] font-semibold text-white tabular-nums"
      style={{ background: color }}
      initial={false}
      animate={{ scale: chosen ? 1 : 0.25, borderRadius: chosen ? 9 : 16 }}
      transition={shapeTransition}
    >
      <AnimatePresence initial={false} mode="popLayout" custom={roll}>
        <motion.span
          key={shown ?? "none"}
          custom={roll}
          variants={digitVariants}
          initial="enter"
          animate={chosen ? "shown" : "hidden"}
          exit="exit"
          transition={digitTransition}
          className="block"
        >
          {shown}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

/**
 * Materia del modo manual cuyos grupos se abren en un morph que nace de la fila.
 * - `placement="side"`: popover junto a la fila, sin velo (ves la semana mientras eliges).
 * - `placement="center"`: modal centrado.
 * Viajan de la fila al panel: el nombre, el código y, si hay grupo elegido, su cuadro.
 * En reposo, el punto o el cuadro de la fila es `GroupIndicator` (fuera del botón): cambia
 * de forma en su sitio al elegir o quitar un grupo.
 * `children` son las opciones de grupo (GroupOption).
 * `disabled`: la materia no se puede abrir ni arrastrar (ej. ningún grupo tiene día y hora);
 * se ve atenuada y dice por qué (`disabledReason`).
 */
function SubjectGroupsMorphComponent({
  materia,
  chosenGroup,
  open,
  onOpenChange,
  placement = "side",
  draggable = false,
  disabled = false,
  disabledReason = "Sin horario",
  onDragStart,
  onDragEnd,
  children,
}) {
  const color = subjectColor(materia.codigo);
  // Grupo que había al abrir: si cambió, el cuadro no vuelve viajando (lo anima el indicador).
  const [openedWith, setOpenedWith] = useState(chosenGroup);
  // ¿El cuadro que vuelve del panel ya llegó a la fila? Mientras viaja, se ve él y el
  // indicador fijo espera; al llegar (onArrive) se intercambian en el mismo sitio.
  const [home, setHome] = useState(true);
  const closing = useRef(false);
  const fallback = useRef(null);
  const handleOpenChange = (next) => {
    clearTimeout(fallback.current);
    closing.current = !next;
    if (next) {
      setOpenedWith(chosenGroup);
      setHome(false);
    } else {
      // Respaldo por si la animación no avisa (ej. se interrumpe).
      fallback.current = setTimeout(() => setHome(true), 500);
    }
    onOpenChange?.(next);
  };
  const arrive = () => {
    if (closing.current) setHome(true);
  };
  const travelling = !home && chosenGroup != null && openedWith === chosenGroup;

  return (
    <MorphDialog open={open} onOpenChange={handleOpenChange}>
      {/* El arrastre (HTML5) va en un div normal: motion usa onDragStart para su propio gesto. */}
      <div
        className={cx("relative", disabled && "opacity-40")}
        draggable={draggable && !disabled}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <MorphDialogTrigger
          unstyled
          radius={12}
          disabled={disabled}
          className={cx(
            "flex w-full items-center gap-3 px-3 py-2.5 text-left",
            disabled ? "cursor-not-allowed" : "hover:bg-hover",
            draggable && !disabled && "active:cursor-grabbing",
          )}
        >
          {/* Hueco del indicador. Con grupo, guarda el cuadro que viaja al panel; solo se ve
              en el viaje de regreso (hasta que llega), en reposo lo cubre GroupIndicator. */}
          {chosenGroup != null ? (
            <MorphShared name="marker" className="shrink-0" onArrive={arrive}>
              <span className="block" style={{ opacity: travelling ? 1 : 0 }}>
                <GroupSquare color={color} chosenGroup={chosenGroup} />
              </span>
            </MorphShared>
          ) : (
            <span aria-hidden="true" className="size-8 shrink-0" />
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] text-foreground">
              <MorphDialogTitle>{materia.nombre}</MorphDialogTitle>
            </span>
            <span className="mt-0.5 block text-xs text-text-muted tabular-nums">
              <MorphShared name="code">{materia.codigo}</MorphShared>
              {disabled && <span> · {disabledReason}</span>}
            </span>
          </span>
          <span aria-hidden="true" className="size-4 shrink-0" />
        </MorphDialogTrigger>

        {/* Indicador y flecha viven fuera del botón: no viajan con el morph. Se ocultan
            al abrir y reaparecen cuando el cierre ya está terminando. */}
        <MorphAfterClose className="pointer-events-none absolute inset-y-0 left-3 flex w-8 items-center justify-center">
          {/* Espera a que el cuadro viajero llegue; entonces aparece en el mismo instante. */}
          <span className="flex" style={{ opacity: travelling ? 0 : 1 }}>
            <GroupIndicator color={color} chosenGroup={chosenGroup} />
          </span>
        </MorphAfterClose>
        <MorphAfterClose className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
          <IconChevronRight className="size-4 text-text-muted" />
        </MorphAfterClose>
      </div>

      <MorphDialogContent
        title={materia.nombre}
        subtitle={<MorphShared name="code">{materia.codigo}</MorphShared>}
        leading={
          chosenGroup != null ? (
            <MorphShared name="marker" className="shrink-0">
              <GroupSquare color={color} chosenGroup={chosenGroup} />
            </MorphShared>
          ) : undefined
        }
        placement={placement}
        draggable
        radius={22}
        className={placement === "center" ? "max-w-[400px]" : undefined}
      >
        <MorphSettledGate>
          <div
            role="radiogroup"
            aria-label={`Grupos de ${materia.nombre}`}
            className="-mx-2 flex flex-col"
          >
            {children}
          </div>
        </MorphSettledGate>
      </MorphDialogContent>
    </MorphDialog>
  );
}

export const SubjectGroupsMorph = memo(SubjectGroupsMorphComponent);
export default SubjectGroupsMorph;
