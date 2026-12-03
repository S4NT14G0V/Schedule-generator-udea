import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { HorariosService } from "@/services/horarios.service.js";
import { useMateriasStore } from "@/store/materias.store.js";
import { MOCK_DATA } from "@/data/materias.mock.js";

const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== "false";
const MOCK_FACULTADES = [{ value: MOCK_DATA.facultad, label: MOCK_DATA.facultad }];
const MOCK_PROGRAMAS = [{ value: MOCK_DATA.programa.codigo, label: MOCK_DATA.programa.nombre }];

/**
 * Catálogo de facultades y programas + carga de materias.
 * Misma lógica que el diseño anterior (mock o API real según VITE_USE_MOCK_DATA).
 */
export function useProgramCatalog() {
  const [facultades, setFacultades] = useState(USE_MOCK_DATA ? MOCK_FACULTADES : []);
  const [programas, setProgramas] = useState(USE_MOCK_DATA ? MOCK_PROGRAMAS : []);
  const [facultad, setFacultad] = useState(() =>
    USE_MOCK_DATA ? MOCK_DATA.facultad : localStorage.getItem("selectedFacultad") || "",
  );
  const [programa, setPrograma] = useState(() =>
    USE_MOCK_DATA ? MOCK_DATA.programa.codigo : localStorage.getItem("selectedPrograma") || "",
  );
  const [loadingFacultades, setLoadingFacultades] = useState(!USE_MOCK_DATA);
  const [loadingProgramas, setLoadingProgramas] = useState(false);
  const [loadingMaterias, setLoadingMaterias] = useState(false);
  const [error, setError] = useState(null);
  const [retry, setRetry] = useState(0);

  const setMateriasData = useMateriasStore((s) => s.setMateriasData);

  useEffect(() => {
    if (USE_MOCK_DATA) return undefined;
    let alive = true;
    setLoadingFacultades(true);
    setError(null);
    HorariosService.getFacultades()
      .then((data) => alive && setFacultades(data || []))
      .catch(() => alive && setError("No pudimos cargar las facultades."))
      .finally(() => alive && setLoadingFacultades(false));
    return () => {
      alive = false;
    };
  }, [retry]);

  useEffect(() => {
    if (USE_MOCK_DATA) return undefined;
    if (!facultad) {
      setProgramas([]);
      return undefined;
    }
    let alive = true;
    setLoadingProgramas(true);
    HorariosService.getProgramas(facultad)
      .then((data) => alive && setProgramas(data || []))
      .catch(() => {
        if (!alive) return;
        setProgramas([]);
        toast.error("No pudimos cargar los programas");
      })
      .finally(() => alive && setLoadingProgramas(false));
    return () => {
      alive = false;
    };
  }, [facultad]);

  const chooseFacultad = useCallback((value) => {
    setFacultad(value);
    setPrograma("");
    localStorage.setItem("selectedFacultad", value);
    localStorage.removeItem("selectedPrograma");
  }, []);

  const choosePrograma = useCallback((value) => {
    setPrograma(value);
    localStorage.setItem("selectedPrograma", value);
  }, []);

  /**
   * Carga las materias del programa. Por defecto, el elegido en el catálogo; el perfil pasa
   * `fac`/`prog` para cambiar de programa sin volver al inicio. Devuelve true si cargó.
   */
  const loadMaterias = useCallback(
    async (fac = facultad, prog = programa) => {
      if (!fac || !prog) return false;
      setLoadingMaterias(true);
      try {
        if (USE_MOCK_DATA) {
          setMateriasData(MOCK_DATA);
          return true;
        }
        const f = facultades.find((x) => x.value === fac);
        const p = programas.find((x) => x.value === prog);
        const data = await HorariosService.getHorarios(fac, prog, f?.label || "", p?.label || "");
        if (!data?.materias?.length) {
          toast.error("No hay horarios disponibles para este programa");
          return false;
        }
        setMateriasData(data);
        return true;
      } catch {
        toast.error("No pudimos obtener los horarios. Intenta de nuevo.");
        return false;
      } finally {
        setLoadingMaterias(false);
      }
    },
    [facultad, programa, facultades, programas, setMateriasData],
  );

  return {
    facultades,
    programas,
    facultad,
    programa,
    chooseFacultad,
    choosePrograma,
    loadMaterias,
    loadingFacultades,
    loadingProgramas,
    loadingMaterias,
    error,
    retry: () => setRetry((n) => n + 1),
  };
}

/** Genera combinaciones de horario con las materias seleccionadas. */
export function useGenerateSchedules() {
  const [generating, setGenerating] = useState(false);
  const materias = useMateriasStore((s) => s.materias);
  const seleccionadas = useMateriasStore((s) => s.materiasSeleccionadas);
  const horaMinima = useMateriasStore((s) => s.horaMinima);
  const evitarHuecos = useMateriasStore((s) => s.evitarHuecos);
  const setHorariosGenerados = useMateriasStore((s) => s.setHorariosGenerados);

  const generate = useCallback(async () => {
    const codigos = Object.keys(seleccionadas);
    if (!codigos.length) return false;
    setGenerating(true);
    try {
      const horarios = await HorariosService.generarHorarios(materias, codigos, {
        horaMinima,
        evitarHuecos,
      });
      if (!horarios?.length) {
        toast.error("No hay combinaciones sin choques con esas materias");
        return false;
      }
      setHorariosGenerados(horarios);
      toast.success(
        horarios.length === 1 ? "Encontramos 1 opción" : `Encontramos ${horarios.length} opciones`,
      );
      return true;
    } catch {
      toast.error("No pudimos generar horarios");
      return false;
    } finally {
      setGenerating(false);
    }
  }, [materias, seleccionadas, horaMinima, evitarHuecos, setHorariosGenerados]);

  return { generate, generating, count: Object.keys(seleccionadas).length };
}

/** Exporta la semana (el elemento del ref) como PNG o PDF. Carga las librerías bajo demanda. */
export function useExportSchedule(ref) {
  const [exporting, setExporting] = useState(false);

  const exportAs = useCallback(
    async (type) => {
      const el = ref.current;
      if (!el) {
        toast.error("No encontramos el horario");
        return;
      }
      setExporting(true);
      // Deja que el navegador pinte el indicador de carga antes de capturar: la captura
      // bloquea el hilo principal y, sin esta pausa, el indicador no llegaba a verse.
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      try {
        const { default: html2canvas } = await import("html2canvas-pro");
        const background = getComputedStyle(el).backgroundColor || "#ffffff";
        const canvas = await html2canvas(el, {
          backgroundColor: background,
          scale: 2,
          logging: false,
          onclone: (doc) => {
            // Sin animaciones a medio camino en la captura.
            doc.querySelectorAll("[style]").forEach((n) => {
              if (n.style.opacity && n.style.opacity !== "1") n.style.opacity = "1";
              if (n.style.transform) n.style.transform = "none";
            });
          },
        });
        if (type === "pdf") {
          const { default: jsPDF } = await import("jspdf");
          const pdf = new jsPDF({
            orientation: canvas.width > canvas.height ? "landscape" : "portrait",
            unit: "px",
            format: [canvas.width, canvas.height],
          });
          pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, canvas.width, canvas.height);
          pdf.save("mi-horario-udea.pdf");
        } else {
          const link = document.createElement("a");
          link.download = "mi-horario-udea.png";
          link.href = canvas.toDataURL("image/png");
          link.click();
        }
        toast.success(type === "pdf" ? "PDF descargado" : "Imagen descargada");
      } catch {
        toast.error("No pudimos exportar el horario");
      } finally {
        setExporting(false);
      }
    },
    [ref],
  );

  return { exportAs, exporting };
}
