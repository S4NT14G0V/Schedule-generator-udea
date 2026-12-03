import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconSliders,
  MorphAfterClose,
  MorphDialog,
  MorphDialogContent,
  MorphDialogTrigger,
  MorphShared,
  SegmentedControl,
  Select,
  Switch,
  Tip,
} from "@/design";
import { DEFAULT_FILTERS, DIAS, JORNADAS, filtersActive } from "./filters.js";
import { AutoHeight, Chip, Hint, PanelBody, Section } from "./PanelParts.jsx";

const HOURS = Array.from({ length: 9 }, (_, i) => i + 6).map((h) => ({
  value: String(h),
  label: `Desde las ${h <= 12 ? h : h - 12}:00 ${h < 12 ? "a. m." : "p. m."}`,
}));

// Una línea cada una: así la ayuda no cambia de alto al cambiar de modo.
const MODE_HINT = {
  automatico: "Generamos todas las combinaciones sin choques.",
  manual: "Eliges cada grupo o lo arrastras a la semana.",
};

/*
 * Preferencias de generación (solo en automático). Mismos tiempos que la lista del
 * sidebar al buscar: al irse, se desvanecen rápido y luego el hueco se cierra con un
 * resorte, así lo de abajo (Mostrar, Jornada, Días) sube desde donde estaba y el panel se
 * acorta con ello. Al volver, primero se abre el hueco y luego aparecen.
 * El margen negativo anula el gap del padre cuando el bloque mide 0 (el relleno de arriba
 * lo devuelve cuando está abierto); el -mx-1/px-1 deja sitio al anillo de foco.
 */
const layoutSpring = { type: "spring", bounce: 0.1, duration: 0.42 };
const generationMotion = {
  initial: { height: 0, opacity: 0 },
  animate: {
    height: "auto",
    opacity: 1,
    transition: { height: layoutSpring, opacity: { delay: 0.3, duration: 0.18 } },
  },
  exit: {
    height: 0,
    opacity: 0,
    transition: { opacity: { duration: 0.08 }, height: { ...layoutSpring, delay: 0.08 } },
  },
};

const toggle = (list, value) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

/**
 * Un solo botón para "cómo ver y armar": el modo (automático / manual) y los filtros de
 * la lista. En automático suma las preferencias de generación (primera clase, evitar
 * huecos) y los interruptores de arrastre (materias a la semana, bloques personales).
 * Así la barra queda en buscar · opciones · limpiar.
 * Los cambios se aplican al momento (la lista de atrás se filtra mientras eliges); el panel
 * se cierra con Esc, la X o tocando fuera. Con filtros activos, el ícono lleva un punto.
 */
export function OptionsMorph({
  mode,
  onModeChange,
  filters = DEFAULT_FILTERS,
  onFiltersChange,
  generation = {},
  drag = {},
}) {
  const { horaMinima = 6, onHoraMinima, evitarHuecos = false, onEvitarHuecos } = generation;
  const { subjects: dragSubjects = false, onSubjects: onDragSubjects } = drag;
  const { blocks: dragBlocks = false, onBlocks: onDragBlocks } = drag;
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("horario");
  const active = filtersActive(filters);
  const activeCount =
    (filters.show !== "todas" ? 1 : 0) + filters.jornadas.length + filters.dias.length;
  const set = (patch) => onFiltersChange?.({ ...filters, ...patch });
  const current = mode || "automatico";

  return (
    <MorphDialog open={open} onOpenChange={setOpen}>
      <span className="relative inline-flex">
        <Tip label="Opciones">
          <MorphDialogTrigger
            unstyled
            radius={10}
            aria-label={active ? "Opciones (filtros activos)" : "Opciones"}
            className="inline-flex size-9 items-center justify-center text-text-secondary transition-colors hover:bg-hover hover:text-foreground"
          >
            <MorphShared name="icon" className="flex">
              <IconSliders className="size-[18px]" />
            </MorphShared>
          </MorphDialogTrigger>
        </Tip>
        {active && (
          <MorphAfterClose className="pointer-events-none absolute right-1 top-1 flex">
            <span className="size-2 rounded-full border-2 border-background bg-brand" />
          </MorphAfterClose>
        )}
      </span>

      <MorphDialogContent
        title="Opciones"
        leading={
          <MorphShared name="icon" className="flex text-text-secondary">
            <IconSliders className="size-[18px]" />
          </MorphShared>
        }
        placement="below"
        sideWidth={340}
        radius={20}
      >
        <PanelBody>
          {/* Dos pestañas para que el panel quepa en pantallas bajas. */}
          <SegmentedControl
            label="Sección"
            fullWidth
            value={tab}
            onChange={setTab}
            options={[
              { value: "horario", label: "Horario" },
              { value: "filtros", label: activeCount ? `Filtros · ${activeCount}` : "Filtros" },
            ]}
          />
          <AutoHeight className="-mt-2">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.16 } }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                className="flex flex-col gap-6 pt-2"
              >
                {tab === "horario" ? (
                  <>
                    <Section title="Armar horario">
                      <SegmentedControl
                        label="Armar horario"
                        fullWidth
                        value={current}
                        onChange={onModeChange}
                        options={[
                          { value: "automatico", label: "Automático" },
                          { value: "manual", label: "Manual" },
                        ]}
                      />
                      <Hint>{MODE_HINT[current]}</Hint>
                      {/* Preferencias de generación: solo tienen sentido en automático. */}
                      <AnimatePresence initial={false}>
                        {current === "automatico" && (
                          <motion.div
                            key="generation"
                            {...generationMotion}
                            className="-mx-1 -mt-4 overflow-hidden px-1"
                          >
                            <div className="flex flex-col gap-4 pt-4">
                              <Select
                                label="Primera clase"
                                options={HOURS}
                                value={String(horaMinima)}
                                onChange={(v) => onHoraMinima?.(Number(v))}
                              />
                              <Switch
                                className="px-1"
                                label="Evitar huecos"
                                description="Menos tiempo libre entre clases."
                                checked={evitarHuecos}
                                onChange={onEvitarHuecos}
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </Section>

                    <Section title="Arrastrar">
                      <Switch
                        className="px-1"
                        label="Materias a la semana"
                        description="Solo en modo manual."
                        checked={dragSubjects}
                        onChange={onDragSubjects}
                      />
                      <Switch
                        className="px-1"
                        label="Bloques personales"
                        description="Arrastra sobre un espacio libre."
                        checked={dragBlocks}
                        onChange={onDragBlocks}
                      />
                    </Section>
                  </>
                ) : (
                  <>
                    <Section
                      title="Mostrar"
                      aside={
                        active && (
                          <button
                            type="button"
                            onClick={() => onFiltersChange?.(DEFAULT_FILTERS)}
                            className="text-[13px] text-brand hover:opacity-75"
                          >
                            Restablecer
                          </button>
                        )
                      }
                    >
                      <SegmentedControl
                        label="Mostrar"
                        fullWidth
                        value={filters.show}
                        onChange={(show) => set({ show })}
                        options={[
                          { value: "todas", label: "Todas" },
                          { value: "cupo", label: "Con cupo" },
                          { value: "elegidas", label: "Elegidas" },
                        ]}
                      />
                    </Section>

                    <Section title="Jornada">
                      <div className="grid grid-cols-3 gap-2">
                        {JORNADAS.map((j) => (
                          <Chip
                            key={j.value}
                            selected={filters.jornadas.includes(j.value)}
                            onClick={() => set({ jornadas: toggle(filters.jornadas, j.value) })}
                          >
                            {j.label}
                          </Chip>
                        ))}
                      </div>
                    </Section>

                    <Section title="Días en que puedes ir">
                      <div className="grid grid-cols-6 gap-2">
                        {DIAS.map((d) => (
                          <Chip
                            key={d.value}
                            aria-label={d.value}
                            selected={filters.dias.includes(d.value)}
                            onClick={() => set({ dias: toggle(filters.dias, d.value) })}
                          >
                            {d.label}
                          </Chip>
                        ))}
                      </div>
                      <Hint>Verás materias con algún grupo que quepa.</Hint>
                    </Section>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </AutoHeight>
        </PanelBody>
      </MorphDialogContent>
    </MorphDialog>
  );
}

export default OptionsMorph;
