import { useState } from "react";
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

  return (
    <MorphDialog open={open} onOpenChange={setOpen}>
      <MorphDialogTrigger
        unstyled
        radius={EXPORT_RADIUS}
        disabled={disabled || exporting}
        className="inline-flex h-9 items-center gap-2 px-3 text-[15px] font-medium text-text-secondary transition-colors hover:bg-hover hover:text-foreground disabled:opacity-35"
      >
        {exporting ? (
          <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
        ) : (
          <MorphShared name="icon" className="flex">
            <IconDownload className="size-[18px]" />
          </MorphShared>
        )}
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
                setOpen(false);
                onExport?.(value);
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
