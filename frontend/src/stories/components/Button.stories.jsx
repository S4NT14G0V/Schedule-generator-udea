import { fn } from "storybook/test";
import { Button } from "@/design";

export default {
  title: "Componentes/Button",
  component: Button,
  args: { children: "Generar horarios", onClick: fn() },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "ghost", "destructive"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
};

export const Principal = { args: { variant: "primary" } };
export const Secundario = { args: { variant: "secondary", children: "Cancelar" } };
export const Fantasma = { args: { variant: "ghost", children: "Ver detalles" } };
export const Peligro = { args: { variant: "destructive", children: "Eliminar" } };
export const Cargando = { args: { loading: true, children: "Generando…" } };
export const Deshabilitado = { args: { disabled: true } };

export const Tamaños = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} size="sm">
        Pequeño
      </Button>
      <Button {...args} size="md">
        Mediano
      </Button>
      <Button {...args} size="lg">
        Grande
      </Button>
    </div>
  ),
};
