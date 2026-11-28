import { useState } from "react";
import { SegmentedControl, Switch } from "@/design";

export default { title: "Componentes/Controles" };

export const Segmentado = {
  render: function Render() {
    const [value, setValue] = useState("all");
    return (
      <SegmentedControl
        label="Filtro"
        value={value}
        onChange={setValue}
        options={[
          { value: "all", label: "Todas" },
          { value: "selected", label: "Elegidas" },
          { value: "free", label: "Con cupo" },
        ]}
      />
    );
  },
};

export const SegmentadoAnchoCompleto = {
  render: function Render() {
    const [value, setValue] = useState("materias");
    return (
      <div className="w-80">
        <SegmentedControl
          label="Vista"
          fullWidth
          value={value}
          onChange={setValue}
          options={[
            { value: "materias", label: "Materias" },
            { value: "horario", label: "Horario" },
          ]}
        />
      </div>
    );
  },
};

export const Interruptor = {
  render: function Render() {
    const [on, setOn] = useState(true);
    return <Switch checked={on} onChange={setOn} />;
  },
};

export const InterruptorConTexto = {
  render: function Render() {
    const [on, setOn] = useState(false);
    return (
      <div className="w-80">
        <Switch
          label="Evitar huecos"
          description="Prioriza horarios con menos tiempo libre entre clases."
          checked={on}
          onChange={setOn}
        />
      </div>
    );
  },
};
