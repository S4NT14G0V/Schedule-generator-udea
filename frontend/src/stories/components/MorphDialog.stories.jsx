import { useState } from "react";
import {
  Button,
  MorphDialog,
  MorphDialogContent,
  MorphDialogTitle,
  MorphDialogTrigger,
  Switch,
} from "@/design";

export default {
  title: "Componentes/MorphDialog",
  parameters: {
    docs: {
      description: {
        component:
          "Modal que nace del botón que lo abre: ambos comparten `layoutId`. El título del botón (`MorphDialogTitle`) viaja y se vuelve el título del modal; el resto del contenido aparece solo con opacidad. `Esc` o clic fuera lo cierran.",
      },
    },
  },
};

export const Basico = {
  render: function Render() {
    const [on, setOn] = useState(false);
    return (
      <MorphDialog>
        <MorphDialogTrigger className="h-10 px-5 text-[15px] font-medium">
          <MorphDialogTitle>Ajustes</MorphDialogTitle>
        </MorphDialogTrigger>
        <MorphDialogContent title="Ajustes">
          <div className="flex flex-col gap-5">
            <Switch
              label="Evitar huecos"
              description="Menos tiempo libre entre clases."
              checked={on}
              onChange={setOn}
            />
            <p className="text-[15px] text-text-muted">
              Este modal nace del botón y vuelve a él al cerrarse.
            </p>
          </div>
        </MorphDialogContent>
      </MorphDialog>
    );
  },
};

export const DesdeBotonOscuro = {
  render: () => (
    <MorphDialog>
      <MorphDialogTrigger className="h-10 bg-foreground px-5 text-[15px] font-medium text-background">
        <MorphDialogTitle>Nuevo bloque</MorphDialogTitle>
      </MorphDialogTrigger>
      <MorphDialogContent title="Nuevo bloque" className="max-w-[380px]">
        <p className="mb-5 text-[15px] text-text-muted">
          Reserva un espacio para trabajo o estudio.
        </p>
        <Button fullWidth>Crear</Button>
      </MorphDialogContent>
    </MorphDialog>
  ),
};
