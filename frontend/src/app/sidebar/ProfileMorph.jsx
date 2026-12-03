import {
  IconUpDown,
  MorphAfterClose,
  MorphDialog,
  MorphDialogContent,
  MorphDialogTitle,
  MorphDialogTrigger,
  MorphShared,
  SegmentedControl,
  Select,
  cx,
} from "@/design";
import { ACCENTS } from "../accents.js";
import { PanelBody, Section } from "./PanelParts.jsx";

/**
 * Perfil al pie del sidebar. La fila (programa, facultad y semestre) es el botón; el modal
 * nace de ella con el mismo título y subtítulo. Ahí se cambia el programa y la facultad (como
 * en el inicio), el tema y el color de acento.
 */
export function ProfileMorph({
  facultades = [],
  facultad,
  onFacultad,
  programas = [],
  programa,
  onPrograma,
  semestre,
  theme = "system",
  onThemeChange,
  accent = "blue",
  onAccentChange,
}) {
  const programName = programas.find((p) => p.value === programa)?.label ?? "Elige tu programa";
  const facultyName = facultades.find((f) => f.value === facultad)?.label;
  const subtitle = [facultyName, semestre && `Semestre ${semestre}`].filter(Boolean).join(" · ");

  return (
    <MorphDialog>
      <div className="relative">
        <MorphDialogTrigger
          unstyled
          radius={14}
          className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-hover"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-medium text-foreground">
              <MorphDialogTitle>{programName}</MorphDialogTitle>
            </span>
            {subtitle && (
              <span className="block truncate text-xs text-text-muted">
                <MorphShared name="subtitle">{subtitle}</MorphShared>
              </span>
            )}
          </span>
          <span aria-hidden="true" className="size-4 shrink-0" />
        </MorphDialogTrigger>
        <MorphAfterClose className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
          <IconUpDown className="size-4 text-text-muted" />
        </MorphAfterClose>
      </div>

      <MorphDialogContent
        title={programName}
        subtitle={subtitle ? <MorphShared name="subtitle">{subtitle}</MorphShared> : undefined}
        draggable
        className="max-w-[420px]"
      >
        <PanelBody>
          <Section title="Programa">
            <Select
              label="Facultad"
              placeholder="Selecciona tu facultad"
              options={facultades}
              value={facultad}
              onChange={onFacultad}
            />
            <Select
              label="Programa"
              placeholder={facultad ? "Selecciona tu programa" : "Primero elige una facultad"}
              options={programas}
              value={programa}
              onChange={onPrograma}
              disabled={!facultad}
            />
          </Section>

          <Section title="Apariencia">
            <SegmentedControl
              label="Tema"
              fullWidth
              value={theme}
              onChange={onThemeChange}
              options={[
                { value: "light", label: "Claro" },
                { value: "dark", label: "Oscuro" },
                { value: "system", label: "Automático" },
              ]}
            />
            <div className="flex items-center justify-between gap-4 px-1">
              <span className="text-[15px] text-foreground">Acento</span>
              <div role="radiogroup" aria-label="Color de acento" className="flex gap-2">
                {ACCENTS.map((a) => {
                  const selected = a.value === accent;
                  return (
                    <button
                      key={a.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={a.label}
                      onClick={() => onAccentChange?.(a.value)}
                      className={cx(
                        "size-6 rounded-full",
                        selected &&
                          "shadow-[0_0_0_2px_var(--surface-raised),0_0_0_4px_var(--border)]",
                      )}
                      style={{ background: a.light }}
                    />
                  );
                })}
              </div>
            </div>
          </Section>
        </PanelBody>
      </MorphDialogContent>
    </MorphDialog>
  );
}

export default ProfileMorph;
