import { useState } from "react";
import { fn } from "storybook/test";
import { IconDocument, IconDownload, IconPhoto, Menu, Select } from "@/design";

export default { title: "Componentes/Menús" };

const programas = [
  "Ingeniería de Sistemas",
  "Ingeniería Industrial",
  "Ingeniería Electrónica",
  "Ingeniería Civil",
  "Ingeniería Química",
  "Ingeniería Mecánica",
  "Ingeniería Ambiental",
  "Ingeniería de Materiales",
  "Bioingeniería",
  "Ingeniería Sanitaria",
  "Ingeniería Agroindustrial",
].map((label, i) => ({ value: String(500 + i), label }));

export const SelectorConBuscador = {
  parameters: {
    docs: {
      description: {
        story: "Con más de 8 opciones aparece un buscador. Teclado: ↑ ↓ Enter Esc.",
      },
    },
  },
  render: function Render() {
    const [value, setValue] = useState("");
    return (
      <div className="w-80">
        <Select
          label="Programa"
          placeholder="Selecciona tu programa"
          options={programas}
          value={value}
          onChange={setValue}
        />
      </div>
    );
  },
};

export const MenuDeAcciones = {
  render: () => (
    <Menu
      label="Exportar horario"
      align="start"
      items={[
        { label: "Imagen PNG", description: "Para compartir", icon: <IconPhoto />, onSelect: fn() },
        {
          label: "Documento PDF",
          description: "Para imprimir",
          icon: <IconDocument />,
          onSelect: fn(),
        },
      ]}
      trigger={({ ref, props }) => (
        <button
          ref={ref}
          type="button"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-surface-muted px-5 text-[15px] font-medium text-foreground"
          {...props}
        >
          <IconDownload className="size-4" />
          Exportar
        </button>
      )}
    />
  ),
};
