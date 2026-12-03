import { motion } from "framer-motion";
import { Button, EmptyState, IconCalendar, IconGithub, Select } from "@/design";
import { DitherBackground } from "./onboarding/DitherBackground.jsx";

/**
 * Bienvenida: a la izquierda el fondo animado con dither (desde tablet); a la derecha, el
 * panel para elegir facultad y programa con el diseño nuevo. Una sola acción principal.
 * En móvil solo se ve el panel. Vista pura (sin store) para poder probarla en Storybook.
 * `background={false}` quita el fondo (ej. historias sin canvas).
 */
export function OnboardingView({
  facultades = [],
  programas = [],
  facultad = "",
  programa = "",
  onFacultad,
  onPrograma,
  onContinue,
  loadingFacultades,
  loadingProgramas,
  loadingMaterias,
  error,
  onRetry,
  background = true,
}) {
  return (
    <div className="flex h-full min-h-dvh w-full overflow-hidden bg-background">
      {background && (
        <div className="hidden h-full min-w-0 flex-1 md:block">
          <DitherBackground />
        </div>
      )}
      <main
        className={
          background
            ? "scroll-soft flex h-full w-full flex-col items-center overflow-y-auto bg-background px-6 md:w-[480px] md:shrink-0 md:border-l md:border-border-subtle lg:px-10"
            : "flex min-h-full w-full flex-col items-center bg-background px-4 sm:px-6"
        }
      >
        <div className="flex w-full max-w-[420px] flex-1 flex-col justify-center py-8 md:py-16">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.45 }}
          >
            <h1 className="text-[clamp(1.75rem,6vw,2.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-foreground">
              Arma tu horario.
            </h1>
            <p className="mt-2.5 text-[15px] text-text-muted md:mt-3 md:text-[17px]">
              Elige tu facultad y programa. Nosotros encontramos las combinaciones sin choques.
            </p>
          </motion.div>

          {error ? (
            <EmptyState
              className="mt-7 rounded-[22px] bg-surface-muted md:mt-10"
              title="Sin conexión con el servidor"
              description={error}
              action={
                <Button variant="secondary" size="sm" onClick={onRetry}>
                  Reintentar
                </Button>
              }
            />
          ) : (
            <form
              className="mt-7 flex flex-col gap-4 md:mt-10"
              onSubmit={(e) => {
                e.preventDefault();
                onContinue?.();
              }}
            >
              <Select
                label="Facultad"
                placeholder="Selecciona tu facultad"
                options={facultades}
                value={facultad}
                onChange={onFacultad}
                loading={loadingFacultades}
              />
              <Select
                label="Programa"
                placeholder={facultad ? "Selecciona tu programa" : "Primero elige una facultad"}
                options={programas}
                value={programa}
                onChange={onPrograma}
                loading={loadingProgramas}
                disabled={!facultad}
              />
              <Button
                type="submit"
                size="lg"
                fullWidth
                className="mt-4"
                disabled={!facultad || !programa}
                loading={loadingMaterias}
              >
                {loadingMaterias ? "Cargando materias…" : "Continuar"}
              </Button>
            </form>
          )}
        </div>

        <footer className="flex w-full max-w-[420px] items-center justify-between py-4 text-xs text-text-muted md:py-6">
          <span>Universidad de Antioquia</span>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/S4NT14G0V/Schedule-generator-udea"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
            >
              <IconGithub className="size-3.5" />
              Contribuir
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default OnboardingView;
