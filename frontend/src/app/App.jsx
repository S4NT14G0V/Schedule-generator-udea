import { useLayoutEffect } from "react";
import { Toaster } from "@/design";
import { useMateriasStore } from "@/store/materias.store.js";
import { applyAccent } from "./accents.js";
import { OnboardingView } from "./Onboarding.jsx";
import { Workspace } from "./Workspace.jsx";
import { useProgramCatalog } from "./hooks.js";

const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== "false";

function Onboarding() {
  const c = useProgramCatalog();
  return (
    <OnboardingView
      facultades={c.facultades}
      programas={c.programas}
      facultad={c.facultad}
      programa={c.programa}
      onFacultad={c.chooseFacultad}
      onPrograma={c.choosePrograma}
      onContinue={() => c.loadMaterias()}
      loadingFacultades={c.loadingFacultades}
      loadingProgramas={c.loadingProgramas}
      loadingMaterias={c.loadingMaterias}
      error={c.error}
      onRetry={c.retry}
    />
  );
}

/**
 * Tema (claro / oscuro / automático) y acento del perfil, aplicados a <html> antes de
 * pintar. "Automático" sigue al sistema y cambia en vivo.
 */
function useAppearance() {
  const theme = useMateriasStore((s) => s.theme);
  const accent = useMateriasStore((s) => s.accent);
  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
      applyAccent(accent, dark);
    };
    apply();
    if (theme !== "system") return undefined;
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme, accent]);
}

/** La aplicación: inicio (facultad y programa) o espacio de trabajo. */
export function App() {
  const hasMaterias = useMateriasStore((s) => s.materias?.length > 0);
  const clearMaterias = useMateriasStore((s) => s.clearMaterias);
  useAppearance();

  // Con datos de prueba, cada visita empieza en el inicio (igual que el diseño anterior).
  useLayoutEffect(() => {
    if (USE_MOCK_DATA) clearMaterias();
  }, [clearMaterias]);

  return (
    <>
      <Toaster />
      {hasMaterias ? <Workspace /> : <Onboarding />}
    </>
  );
}

export default App;
