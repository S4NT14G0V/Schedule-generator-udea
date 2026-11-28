import { fn } from "storybook/test";
import { IconButton, IconClose, IconMoon, IconSliders, IconSun } from "@/design";

export default {
  title: "Componentes/IconButton",
  component: IconButton,
  args: { label: "Ajustes", onClick: fn() },
  parameters: {
    docs: {
      description: {
        component:
          "Botón de solo ícono. Pasa el cursor o enfócalo con Tab para ver el tooltip (`Tip`).",
      },
    },
  },
};

export const Basico = { args: { children: <IconSliders /> } };
export const ConAtajo = { args: { label: "Cerrar", shortcut: "Esc", children: <IconClose /> } };
export const Activo = { args: { label: "Modo oscuro", active: true, children: <IconMoon /> } };

export const Grupo = {
  render: () => (
    <div className="flex items-center gap-1 rounded-xl bg-surface-muted p-1">
      <IconButton label="Modo claro">
        <IconSun />
      </IconButton>
      <IconButton label="Modo oscuro">
        <IconMoon />
      </IconButton>
      <IconButton label="Ajustes">
        <IconSliders />
      </IconButton>
    </div>
  ),
};
