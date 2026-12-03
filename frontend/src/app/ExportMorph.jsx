import { useRef, useState } from "react";
import {
  IconDocument,
  IconDownload,
  IconPhoto,
  MorphDialog,
  MorphDialogContent,
  MorphDialogTitle,
  MorphDialogTrigger,
  MorphSettledGate,
  MorphShared,
} from "@/design";

/* El botón y su popover con el mismo radio: el morph no cambia de forma en las esquinas.
 * 14 px, el de los menús flotantes. */
const EXPORT_RADIUS = 14;
/* Respaldo por si el ícono no avisa que llegó (ej. la animación se interrumpe). */
const EXPORT_FALLBACK = 500;

const FORMATS = [
  {
    value: "png",
    title: "Imagen PNG",
    description: "Para compartir o de fondo de pantalla",
    icon: <IconPhoto className="mt-0.5 size-[18px] shrink-0 text-text-secondary" />,
  },
  {
    value: "pdf",
    title: "Documento PDF",
    description: "Para imprimir",
    icon: <IconDocument className="mt-0.5 size-[18px] shrink-0 text-text-secondary" />,
  },
];

/**
 * Exportar la semana, en un popover que nace de su botón: el ícono y el título "Exportar"
 * viajan al encabezado del panel.
 * Elegir un formato cierra el panel y llama a `onExport(formato)`.
 */
export function ExportMorph({ onExport, exporting = false, disabled = false }) {
  const [open, setOpen] = useState(false);
  // Formato elegido que espera a que el popover vuelva al botón para exportarse.
  const pending = useRef(null);
  const runPending = () => {
    const format = pending.current;
    if (!format) return;
    pending.current = null;
    onExport?.(format);
  };

  return (
    <MorphDialog open={open} onOpenChange={setOpen}>
      <MorphDialogTrigger
        unstyled
        radius={EXPORT_RADIUS}
        disabled={disabled}
        aria-busy={exporting || undefined}
        // Mientras exporta, bloqueado pero sin atenuarse: el indicador debe verse bien.
        className="inline-flex h-9 items-center gap-2 px-3 text-[15px] font-medium text-text-secondary transition-colors hover:bg-hover hover:text-foreground disabled:opacity-35 aria-busy:pointer-events-none aria-busy:text-foreground"
      >
        {/* El ícono compartido siempre está montado; mientras exporta solo cambia lo de
            dentro (si se desmontara, al volver "volaría" desde donde estuvo el panel). */}
        <MorphShared
          name="icon"
          onArrive={runPending}
          className="flex size-[18px] items-center justify-center"
        >
          {exporting ? (
            // Mismo tamaño que el ícono: anillo tenue con un arco que gira.
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="size-[18px] animate-spin"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeOpacity="0.2"
                strokeWidth="2.25"
              />
              <path
                d="M21 12a9 9 0 0 0-9-9"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <IconDownload className="size-[18px]" />
          )}
        </MorphShared>
        <MorphDialogTitle>Exportar</MorphDialogTitle>
      </MorphDialogTrigger>

      <MorphDialogContent
        title="Exportar"
        leading={
          <MorphShared name="icon" className="flex text-text-secondary">
            <IconDownload className="size-[18px]" />
          </MorphShared>
        }
        placement="below"
        sideWidth={300}
        radius={EXPORT_RADIUS}
      >
        <MorphSettledGate className="-mx-2 flex flex-col">
          {FORMATS.map(({ value, title, description, icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                // Exporta cuando el popover ya volvió al botón (el ícono avisa al llegar). Si
                // empezara ya, el botón cambiaría su ícono por el indicador de carga a mitad
                // del morph (estirado sobre el panel) y la captura trabaría el cierre.
                pending.current = value;
                setOpen(false);
                setTimeout(runPending, EXPORT_FALLBACK);
              }}
              className="flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 text-left hover:bg-hover"
            >
              {icon}
              <span>
                <span className="block text-[15px] font-medium text-foreground">{title}</span>
                <span className="mt-0.5 block text-[13px] text-text-muted">{description}</span>
              </span>
            </button>
          ))}
        </MorphSettledGate>
      </MorphDialogContent>
    </MorphDialog>
  );
}

export default ExportMorph;
