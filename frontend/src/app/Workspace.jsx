import { useCallback, useMemo, useRef, useState } from "react";
import {
  Button,
  EmptyState,
  EventDetails,
  GroupOption,
  IconCalendar,
  IconTrash,
  MorphDialog,
  MorphDialogContent,
  SchedulePager,
  SegmentedControl,
  Skeleton,
  WeekGrid,
  formatHour,
  notify,
} from "@/design";
import { useMateriasStore } from "@/store/materias.store.js";
import { ExportMorph } from "./ExportMorph.jsx";
import { Sidebar } from "./sidebar/Sidebar.jsx";
import { MiniWeek, VersionPeek } from "./mobile/MiniWeek.jsx";
import { MobileWeek } from "./mobile/MobileWeek.jsx";
import { PHONE_QUERY, useMediaQuery } from "./mobile/useMediaQuery.js";
import { useExportSchedule, useGenerateSchedules, useProgramCatalog } from "./hooks.js";
import { buildEvents, dropSlotsFor, newBlock, summarizeGroup } from "./scheduleLogic.js";

/** Detalle de un bloque personal: renombrar y eliminar. */
export function BlockDetail({ event, onRename, onDelete }) {
  return (
    <div className="flex flex-col gap-5">
      <label className="flex flex-col gap-1.5">
        <span className="px-1 text-[13px] font-medium text-text-secondary">Nombre</span>
        <input
          autoFocus
          defaultValue={event.nombre}
          onChange={(e) => onRename(e.target.value || "Bloque personal")}
          onFocus={(e) => e.target.select()}
          className="h-11 rounded-xl bg-surface-muted px-4 text-[15px] text-foreground outline-none transition-shadow focus:shadow-[0_0_0_3px_var(--brand-subtle)]"
        />
      </label>
      <p className="px-1 text-[15px] text-text-secondary tabular-nums">
        {event.dia}, {formatHour(event.inicio, { withPeriod: true })} –{" "}
        {formatHour(event.fin, { withPeriod: true })}
      </p>
      <Button variant="destructive" fullWidth onClick={onDelete}>
        <IconTrash className="size-4" />
        Eliminar bloque
      </Button>
    </div>
  );
}

/**
 * Espacio de trabajo: materias a la izquierda y la semana a la derecha, conectado al store.
 * En pantallas pequeñas se ve una cosa a la vez, con un selector flotante abajo.
 */
export function Workspace() {
  const [mobileTab, setMobileTab] = useState("materias");
  // Teléfono: semana de un día a la vez y miniatura flotante sobre la lista.
  const isPhone = useMediaQuery(PHONE_QUERY);
  const [openKey, setOpenKey] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [preview, setPreview] = useState(null);
  const [chooser, setChooser] = useState(null); // { materia, grupos }
  const gridRef = useRef(null);

  const s = useMateriasStore();
  const {
    materias,
    semestre,
    materiasSeleccionadas: selected,
    toggleMateriaSelected: toggle,
    gruposSeleccionados,
    selectGrupo,
    horariosGenerados: horarios,
    horarioActualIndex: index,
    setHorarioActualIndex: setIndex,
    clearHorariosGenerados,
    generationMode,
    setGenerationMode,
    manualBlocks,
    addManualBlock,
    removeManualBlock,
    renameManualBlock,
    horaMinima,
    setHoraMinima,
    evitarHuecos,
    setEvitarHuecos,
    theme,
    setTheme,
    accent,
    setAccent,
    dragSubjects,
    setDragSubjects,
    dragBlocks,
    setDragBlocks,
  } = s;
  const mode = generationMode === "manual" ? "manual" : "automatico";
  const manual = mode === "manual";
  const catalog = useProgramCatalog();
  const { generate, generating } = useGenerateSchedules();
  const { exportAs, exporting } = useExportSchedule(gridRef);

  const events = useMemo(
    () =>
      buildEvents({
        mode,
        materias,
        gruposSeleccionados,
        horarios,
        index,
        blocks: manualBlocks,
        preview,
      }),
    [mode, materias, gruposSeleccionados, horarios, index, manualBlocks, preview],
  );
  const dropSlots = useMemo(
    () => (dragging ? dropSlotsFor(dragging, events) : null),
    [dragging, events],
  );
  const current = horarios?.[index];
  const hasGrid = manual || !!current;
  const hasClasses = events.some((e) => e.kind === "class");

  /* ---- Acciones ---- */

  const setGroup = useCallback(
    (codigo, numero) => {
      if (numero == null) {
        useMateriasStore.setState((st) => {
          const next = { ...st.gruposSeleccionados };
          delete next[codigo];
          return { gruposSeleccionados: next };
        });
      } else {
        selectGrupo(codigo, numero);
      }
    },
    [selectGrupo],
  );

  const chooseGroup = useCallback(
    (materia, numero) => {
      setPreview(null);
      const previous = gruposSeleccionados?.[materia.codigo];
      setGroup(materia.codigo, numero);
      if (numero == null && previous != null) {
        notify.undo(`Quitaste ${materia.nombre}`, () => setGroup(materia.codigo, previous));
      }
    },
    [gruposSeleccionados, setGroup],
  );

  const handleGenerate = async () => {
    const ok = await generate();
    if (ok) setMobileTab("horario");
  };

  const handlePreview = useCallback((materia, grupo) => {
    setPreview(
      grupo
        ? {
            codigoMateria: materia.codigo,
            nombreMateria: materia.nombre,
            numeroGrupo: grupo.numero,
            horarios: grupo.horarios,
            profesor: grupo.profesor,
          }
        : null,
    );
  }, []);

  const handleDragSubject = useCallback(
    (materia) => {
      setDragging(materia);
      if (materia && dropSlotsFor(materia, events).length === 0) {
        notify.error(`Ningún grupo de ${materia.nombre} cabe en tu semana`);
      }
    },
    [events],
  );

  const handleDropSlot = useCallback(
    (slot) => {
      const materia = dragging;
      setDragging(null);
      if (!materia) return;
      if (slot.grupos.length === 1) setGroup(materia.codigo, slot.grupos[0].numero);
      else setChooser({ materia, grupos: slot.grupos });
    },
    [dragging, setGroup],
  );

  const handleCreateBlock = useCallback(
    (range) => {
      const block = newBlock({ ...range, scheduleIndex: manual ? null : index });
      addManualBlock(block);
      // Abre el detalle cuando el bloque ya está pintado, para que el modal nazca de él.
      setTimeout(() => setOpenKey(`block-${block.id}`), 80);
    },
    [addManualBlock, manual, index],
  );

  const handleClear = () => {
    const prev = {
      materiasSeleccionadas: selected,
      gruposSeleccionados,
      horariosGenerados: horarios,
      horarioActualIndex: index,
    };
    if (manual) useMateriasStore.setState({ gruposSeleccionados: {} });
    else {
      useMateriasStore.setState({ materiasSeleccionadas: {} });
      clearHorariosGenerados();
    }
    notify.undo("Limpiaste tu selección", () => useMateriasStore.setState(prev));
  };

  // Cambiar de programa desde el perfil: carga sus materias sin volver al inicio.
  const handlePrograma = async (value) => {
    catalog.choosePrograma(value);
    const ok = await catalog.loadMaterias(catalog.facultad, value);
    const label = catalog.programas.find((p) => p.value === value)?.label;
    if (ok) notify.success(label ? `Cargamos ${label}` : "Cargamos el programa");
  };

  const renderDetail = useCallback(
    (event, close) => {
      if (event.kind === "block") {
        return (
          <BlockDetail
            event={event}
            onRename={(name) => renameManualBlock(event.blockId, name)}
            onDelete={() => {
              const block = useMateriasStore
                .getState()
                .manualBlocks.find((b) => b.id === event.blockId);
              close();
              removeManualBlock(event.blockId);
              if (block) notify.undo("Bloque eliminado", () => addManualBlock(block));
            }}
          />
        );
      }
      return (
        <div className="flex flex-col gap-5">
          <EventDetails event={event} />
          {manual && (
            <Button
              variant="destructive"
              fullWidth
              onClick={() => {
                close();
                const materia = (materias || []).find(
                  (m) => String(m.codigo) === String(event.codigo),
                );
                if (materia) chooseGroup(materia, null);
              }}
            >
              <IconTrash className="size-4" />
              Quitar del horario
            </Button>
          )}
        </div>
      );
    },
    [manual, materias, chooseGroup, renameManualBlock, removeManualBlock, addManualBlock],
  );

  return (
    <div className="flex h-full bg-background">
      <aside
        className={`${mobileTab === "materias" ? "flex" : "hidden"} w-full flex-col pb-16 lg:flex lg:w-[360px] lg:shrink-0 lg:border-r lg:border-border-subtle lg:pb-0`}
      >
        <Sidebar
          mode={mode}
          onModeChange={(m) => {
            setPreview(null);
            setGenerationMode(m);
          }}
          materias={materias || []}
          selected={selected}
          onToggle={toggle}
          onGenerate={handleGenerate}
          generating={generating}
          gruposSeleccionados={gruposSeleccionados}
          events={events}
          onChooseGroup={chooseGroup}
          onPreview={handlePreview}
          onDragSubject={handleDragSubject}
          onClear={handleClear}
          drag={{
            subjects: dragSubjects,
            onSubjects: setDragSubjects,
            blocks: dragBlocks,
            onBlocks: setDragBlocks,
          }}
          generation={{
            horaMinima,
            onHoraMinima: setHoraMinima,
            evitarHuecos,
            onEvitarHuecos: setEvitarHuecos,
          }}
          profile={{
            facultades: catalog.facultades,
            facultad: catalog.facultad,
            onFacultad: catalog.chooseFacultad,
            programas: catalog.programas,
            programa: catalog.programa,
            onPrograma: handlePrograma,
            semestre,
            theme,
            onThemeChange: setTheme,
            accent,
            onAccentChange: setAccent,
          }}
        />
      </aside>

      <main
        className={`${mobileTab === "horario" ? "flex" : "hidden"} min-w-0 flex-1 flex-col ${
          // En el teléfono, con la píldora de opciones encima del selector, más espacio abajo.
          isPhone && !manual && horarios?.length > 0 ? "pb-28" : "pb-16"
        } lg:flex lg:pb-0`}
      >
        {/* Misma altura y línea de base que la barra del sidebar (h-14, 17 px). Tres
            columnas: título, opciones al centro (en automático) y exportar. */}
        <header className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 pl-6 pr-3">
          <h1 className="truncate text-[17px] font-semibold tracking-tight text-foreground">
            Tu semana
          </h1>
          <div>
            {!manual && !isPhone && (
              <SchedulePager index={index} total={horarios?.length || 0} onChange={setIndex} />
            )}
          </div>
          <div className="flex justify-end">
            <ExportMorph
              onExport={exportAs}
              exporting={exporting}
              disabled={!hasClasses || generating}
            />
          </div>
        </header>

        {generating ? (
          <div className="flex flex-1 flex-col gap-3 px-6 pb-4" aria-label="Generando horarios">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="min-h-[420px] w-full flex-1 rounded-[14px]" />
          </div>
        ) : hasGrid && isPhone ? (
          <>
            <MobileWeek
              key={manual ? "manual" : index}
              events={events}
              openKey={openKey}
              onOpenKeyChange={setOpenKey}
              renderDetail={renderDetail}
              className="flex-1"
            />
            {/* Semana completa oculta: es la que se exporta (la de un día no serviría). */}
            <div
              aria-hidden="true"
              inert
              className="pointer-events-none fixed left-[-10000px] top-0 w-[960px]"
            >
              <WeekGrid ref={gridRef} events={events} minDays={6} dayLines={false} tone="page" />
            </div>
          </>
        ) : hasGrid ? (
          // Sin tarjeta: la semana va directo sobre la página, sin líneas verticales.
          <WeekGrid
            ref={gridRef}
            key={manual ? "manual" : index}
            events={events}
            minDays={6}
            fill
            dayLines={false}
            tone="page"
            className="min-h-0 flex-1 px-4 pb-4"
            dropSlots={dropSubjectsOn(dragSubjects, dropSlots)}
            onDropSlot={handleDropSlot}
            onCreateBlock={dragBlocks ? handleCreateBlock : undefined}
            openKey={openKey}
            onOpenKeyChange={setOpenKey}
            renderDetail={renderDetail}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center px-6 pb-16">
            <EmptyState
              icon={<IconCalendar />}
              title="Todavía no hay horario"
              description="Elige tus materias y pulsa Generar. Te mostraremos todas las combinaciones posibles."
            />
          </div>
        )}
      </main>

      {/* Teléfono: el selector de opciones va en una píldora flotante sobre el selector de
          abajo (en la cabecera no cabe junto al título y Exportar). */}
      {isPhone && !manual && mobileTab === "horario" && horarios?.length > 0 && (
        <div className="fixed inset-x-0 bottom-[84px] z-30 flex justify-center px-4">
          <div className="rounded-full bg-surface-raised px-1.5 py-1 shadow-[var(--shadow-floating)] dark:bg-[#2c2c2e]">
            <SchedulePager index={index} total={horarios.length} onChange={setIndex} />
          </div>
        </div>
      )}
      {isPhone && !manual && mobileTab === "horario" && (
        <VersionPeek events={events} index={index} total={horarios?.length || 0} />
      )}

      {/* Teléfono: miniatura flotante de la semana sobre la lista de materias. */}
      {isPhone && mobileTab === "materias" && (
        <MiniWeek events={events} onOpen={() => setMobileTab("horario")} />
      )}

      {/* Móvil: una vista a la vez. */}
      <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 lg:hidden">
        <div className="w-full max-w-[320px] rounded-full bg-surface-raised p-1 shadow-[var(--shadow-floating)]">
          <SegmentedControl
            label="Vista"
            fullWidth
            value={mobileTab}
            onChange={setMobileTab}
            options={[
              { value: "materias", label: "Materias" },
              { value: "horario", label: "Horario" },
            ]}
          />
        </div>
      </div>

      {/* Varios grupos comparten el hueco donde se soltó la materia. */}
      <MorphDialog open={!!chooser} onOpenChange={(o) => !o && setChooser(null)}>
        {chooser && (
          <MorphDialogContent title={chooser.materia.nombre} className="max-w-[400px]">
            <p className="mb-3 px-1 text-[15px] text-text-muted">
              Varios grupos tienen clase a esa hora. ¿Cuál prefieres?
            </p>
            <div role="radiogroup" className="-mx-2 flex flex-col">
              {chooser.grupos.map((g) => (
                <GroupOption
                  key={g.numero}
                  grupo={g}
                  summary={summarizeGroup(g)}
                  status="available"
                  onChoose={() => {
                    setGroup(chooser.materia.codigo, g.numero);
                    setChooser(null);
                  }}
                />
              ))}
            </div>
          </MorphDialogContent>
        )}
      </MorphDialog>
    </div>
  );
}

/** Huecos para soltar una materia, solo si arrastrar materias está activado. */
function dropSubjectsOn(enabled, slots) {
  return enabled ? slots : null;
}

export default Workspace;
