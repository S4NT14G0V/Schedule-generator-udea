import { useState } from "react";
import { fn } from "storybook/test";
import { OnboardingView } from "@/app/Onboarding.jsx";
import { Workspace } from "@/app/Workspace.jsx";
import { Toaster } from "@/design";
import { useMateriasStore } from "@/store/materias.store.js";
import { MOCK_DATA } from "@/data/materias.mock.js";
import { facultades, horarios, materias, programas, seleccion } from "../fixtures.js";

export default {
  title: "Páginas/App",
  parameters: { layout: "fullscreen" },
};

/* ---------- Inicio ---------- */

export const Inicio = {
  render: function Render() {
    const [f, setF] = useState("");
    const [p, setP] = useState("");
    return (
      <div className="h-dvh">
        <OnboardingView
          facultades={facultades}
          programas={programas}
          facultad={f}
          programa={p}
          onFacultad={(v) => {
            setF(v);
            setP("");
          }}
          onPrograma={setP}
          onContinue={fn()}
        />
      </div>
    );
  },
};

export const InicioCargando = {
  name: "Inicio · cargando",
  render: () => (
    <div className="h-dvh">
      <OnboardingView
        facultades={facultades}
        programas={programas}
        facultad="ING"
        programa="504"
        loadingMaterias
      />
    </div>
  ),
};

export const InicioConError = {
  name: "Inicio · sin conexión",
  render: () => (
    <div className="h-dvh">
      <OnboardingView error="No pudimos cargar las facultades." onRetry={fn()} />
    </div>
  ),
};

/* ---------- Espacio de trabajo (conectado al store, con datos de prueba) ---------- */

/** Pone el store en un estado conocido antes del primer render. */
function Seeded({ state }) {
  useState(() => {
    useMateriasStore.setState({
      ...MOCK_DATA,
      isLoaded: true,
      materiasSeleccionadas: {},
      gruposSeleccionados: {},
      horariosGenerados: [],
      horarioActualIndex: 0,
      manualBlocks: [],
      dragSubjects: true,
      dragBlocks: true,
      ...state,
    });
    return true;
  });
  return (
    <div className="h-dvh">
      <Toaster />
      <Workspace />
    </div>
  );
}

export const Manual = {
  name: "Espacio de trabajo · manual",
  render: () => (
    <Seeded
      key="manual"
      state={{
        generationMode: "manual",
        materias,
        gruposSeleccionados: { [materias[0].codigo]: 1, [materias[2].codigo]: 2 },
      }}
    />
  ),
};

export const Automatico = {
  name: "Espacio de trabajo · automático",
  render: () => (
    <Seeded
      key="auto"
      state={{
        generationMode: "automatico",
        materias,
        materiasSeleccionadas: seleccion,
        horariosGenerados: horarios,
      }}
    />
  ),
};

export const AutomaticoVacio = {
  name: "Espacio de trabajo · sin generar",
  render: () => (
    <Seeded key="auto-empty" state={{ generationMode: "automatico", materias }} />
  ),
};
