import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button, IconCheck, IconTrash, Tip, cx } from "@/design";
import { ManualSubject } from "./ManualSubject.jsx";
import { InlineSearch } from "./InlineSearch.jsx";
import { OptionsMorph } from "./OptionsMorph.jsx";
import { ProfileMorph } from "./ProfileMorph.jsx";
import { DEFAULT_FILTERS, applyFilters, filtersActive } from "./filters.js";
import { isChosen, useSubjectSearch } from "./shared.js";

/** Fila mínima: solo nombre y círculo. Nada de código ni grupos. */
function PlainRow({ materia, selected, onToggle }) {
  const disabled = !(materia.grupos || []).some((g) => g.cupoDisponible > 0);
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      disabled={disabled}
      onClick={() => onToggle?.(materia.codigo)}
      className={cx(
        "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-[15px]",
        "hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40",
        selected ? "font-medium text-foreground" : "text-text-secondary",
      )}
    >
      <span className="truncate">{materia.nombre}</span>
      <span
        aria-hidden="true"
        className={cx(
          "flex size-5 shrink-0 items-center justify-center rounded-full transition-colors",
          selected ? "bg-brand text-on-brand" : "shadow-[inset_0_0_0_1.5px_var(--border)]",
        )}
      >
        {selected && <IconCheck className="size-3" strokeWidth="3" />}
      </span>
    </button>
  );
}

/*
 * Filas al filtrar:
 * 1. Lo que no coincide se desvanece rápido (80 ms) y sale del flujo (popLayout).
 * 2. Lo que coincide espera esos 80 ms y sube a su nuevo lugar con un resorte.
 * 3. Lo que reaparece (al borrar la búsqueda) espera a que las que se movieron
 *    lleguen a su sitio y recién entonces aparece: así nada queda encima de nada.
 */
const rowMotion = {
  layout: "position",
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { delay: 0.4, duration: 0.18 } },
  exit: { opacity: 0, transition: { duration: 0.08 } },
  transition: { layout: { type: "spring", bounce: 0.1, duration: 0.42, delay: 0.08 } },
};

/*
 * Botón Generar al cambiar de modo. Entrada: el hueco se abre (resorte), un punto del
 * centro se estira hasta el botón completo (clip-path) y el texto aparece. Salida: al revés
 * y más rápida, como todo lo que se va.
 */
const slotSpring = { type: "spring", bounce: 0.1, duration: 0.42 };
// Mismo formato en los dos (solo %): framer solo interpola recortes con la misma forma.
const DOT = "inset(22% 45% 22% 45% round 999px)";
const FULL = "inset(0% 0% 0% 0% round 999px)";
const generateMotion = {
  slot: {
    initial: { height: 0 },
    animate: { height: "auto", transition: slotSpring },
    exit: { height: 0, transition: { ...slotSpring, delay: 0.22 } },
  },
  shape: {
    initial: { clipPath: DOT, opacity: 0 },
    animate: {
      clipPath: FULL,
      opacity: 1,
      transition: {
        clipPath: { type: "spring", bounce: 0.2, duration: 0.5, delay: 0.12 },
        opacity: { duration: 0.1, delay: 0.12 },
      },
    },
    exit: {
      clipPath: DOT,
      opacity: 0,
      transition: {
        clipPath: { duration: 0.22, ease: [0.4, 0, 1, 1] },
        opacity: { duration: 0.08, delay: 0.16 },
      },
    },
  },
  label: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { delay: 0.38, duration: 0.18 } },
    exit: { opacity: 0, transition: { duration: 0.06 } },
  },
};

/**
 * Sidebar de materias.
 * Barra: título · buscar · opciones (modo + filtros) · limpiar. La lista se filtra por búsqueda y por
 * filtros con la misma animación. Al pie, el perfil: programa, facultad, tema y acento.
 * Props extra frente a SidebarMinimal: `filters`/`onFiltersChange` (opcionales: si no
 * llegan, los filtros viven aquí), `generation` (ver OptionsMorph) y `profile` (ver
 * ProfileMorph).
 */
export function Sidebar(props) {
  const { mode = "automatico", onModeChange, materias = [], selected = {}, onToggle } = props;
  const { onGenerate, generating, onClear, profile, generation, drag } = props;
  const manual = mode === "manual";
  const listRef = useRef(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const { query, setQuery, results, searching } = useSubjectSearch(materias);
  const [ownFilters, setOwnFilters] = useState(DEFAULT_FILTERS);
  const filters = props.filters ?? ownFilters;
  const setFilters = props.onFiltersChange ?? setOwnFilters;
  const { gruposSeleccionados } = props;
  const visible = useMemo(
    () =>
      applyFilters(searching ? results : materias, filters, {
        mode,
        selected,
        gruposSeleccionados,
      }),
    [searching, results, materias, filters, mode, selected, gruposSeleccionados],
  );
  const count = materias.filter((m) => isChosen(m, props)).length;

  // Enter en el buscador: en automático marca la primera; en manual abre sus grupos.
  const submit = () => {
    const first = visible[0];
    if (!first) return;
    if (!manual) {
      onToggle?.(first.codigo);
      return;
    }
    const row = listRef.current?.querySelector(
      `[data-subject="${CSS.escape(String(first.codigo))}"]`,
    );
    row?.querySelector('[aria-haspopup="dialog"]')?.click();
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <header className="relative flex h-14 shrink-0 items-center gap-1 pl-5 pr-3">
        {/* El título se queda quieto detrás y solo se desvanece; la caja crece encima. */}
        <motion.h2
          aria-hidden={searchOpen}
          initial={false}
          animate={{ opacity: searchOpen ? 0 : 1 }}
          transition={searchOpen ? { duration: 0.1 } : { delay: 0.2, duration: 0.18 }}
          className="pointer-events-none absolute left-5 text-[17px] font-semibold tracking-tight text-foreground"
        >
          Materias
          {count > 0 && (
            <span className="ml-1.5 font-normal text-text-muted tabular-nums">{count}</span>
          )}
        </motion.h2>
        <div className="flex min-w-0 flex-1 justify-end">
          <InlineSearch
            open={searchOpen}
            onOpenChange={setSearchOpen}
            query={query}
            onQuery={setQuery}
            onSubmit={submit}
            placeholder="Buscar materia"
          />
        </div>
        <OptionsMorph
          mode={mode}
          onModeChange={onModeChange}
          filters={filters}
          onFiltersChange={setFilters}
          generation={generation}
          drag={drag}
        />
        {/* Limpiar, a la derecha de opciones: solo cuando hay algo elegido. */}
        <AnimatePresence initial={false}>
          {count > 0 && (
            <motion.div
              key="clear"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 36 }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.18 }}
              className="flex shrink-0 justify-center overflow-hidden"
            >
              <Tip label="Limpiar selección">
                <button
                  type="button"
                  aria-label="Limpiar selección"
                  onClick={onClear}
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] text-text-secondary transition-colors hover:bg-hover hover:text-destructive"
                >
                  <IconTrash className="size-[18px]" />
                </button>
              </Tip>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Sin layoutScroll: con la lista desplazada, framer arrastraba el scroll a los
          morph de las filas y el panel nacía desde otra fila (más abajo). */}
      <ul
        ref={listRef}
        className="scroll-soft relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-2 pb-2"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((m) => (
            <motion.li key={m.codigo} data-subject={m.codigo} {...rowMotion}>
              {manual ? (
                <ManualSubject materia={m} props={props} />
              ) : (
                <PlainRow materia={m} selected={!!selected[m.codigo]} onToggle={onToggle} />
              )}
            </motion.li>
          ))}
          {visible.length === 0 && (
            <motion.li
              key="empty"
              {...rowMotion}
              className="px-3 py-10 text-center text-[15px] text-text-muted"
            >
              Sin resultados
              {filtersActive(filters) && (
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="mt-2 block w-full text-[15px] text-brand hover:opacity-75"
                >
                  Restablecer filtros
                </button>
              )}
            </motion.li>
          )}
        </AnimatePresence>
      </ul>

      {/* Generar nace de la nada: se abre su espacio, un punto crece hasta ser el botón
          (recorte, no escala: el texto no se deforma) y al final entra el texto. */}
      <AnimatePresence initial={false}>
        {!manual && (
          <motion.div key="generate" {...generateMotion.slot} className="overflow-hidden">
            <div className="px-4 pb-3 pt-2">
              <motion.div {...generateMotion.shape}>
                <Button
                  size="lg"
                  fullWidth
                  disabled={!count}
                  loading={generating}
                  onClick={onGenerate}
                >
                  <motion.span {...generateMotion.label}>Generar</motion.span>
                </Button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="border-t border-border-subtle p-2">
        <ProfileMorph {...profile} />
      </div>
    </div>
  );
}

export default Sidebar;
