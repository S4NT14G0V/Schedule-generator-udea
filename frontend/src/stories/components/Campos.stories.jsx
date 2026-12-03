import { useState } from "react";
import { SearchField, Select } from "@/design";
import { facultades } from "../fixtures.js";

export default { title: "Componentes/Campos" };

export const Busqueda = {
  render: function Render() {
    const [value, setValue] = useState("");
    return (
      <div className="w-80">
        <SearchField value={value} onChange={setValue} placeholder="Buscar por nombre o código" />
      </div>
    );
  },
};

export const Selector = {
  render: function Render() {
    const [value, setValue] = useState("");
    return (
      <div className="w-80">
        <Select
          label="Facultad"
          placeholder="Selecciona tu facultad"
          options={facultades}
          value={value}
          onChange={setValue}
        />
      </div>
    );
  },
};

export const SelectorCargando = {
  render: () => (
    <div className="w-80">
      <Select label="Programa" options={[]} value="" loading />
    </div>
  ),
};
