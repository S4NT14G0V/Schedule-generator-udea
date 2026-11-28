import { motion } from "framer-motion";
import { Button, EmptyState, IconCalendar, IconGithub, Select } from "@/design";

/**
 * Bienvenida: elegir facultad y programa. Una sola acción principal.
 * Vista pura (sin store) para poder probarla en Storybook.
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
}) {
  return (
    <main className="flex min-h-full flex-col items-center bg-background px-4 sm:px-6">
      <div className="flex w-full max-w-[420px] flex-1 flex-col justify-center py-16">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", bounce: 0, duration: 0.6 }}
        >
          <div className="mb-8 flex size-14 items-center justify-center rounded-[16px] bg-brand text-on-brand shadow-[var(--shadow-raised)]">
            <IconCalendar className="size-7" strokeWidth="1.6" />
          </div>
          <h1 className="text-[clamp(2.4rem,7vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-foreground">
            Arma tu horario.
          </h1>
          <p className="mt-3 text-[17px] text-text-muted">
            Elige tu facultad y programa. Nosotros encontramos las combinaciones sin choques.
          </p>
        </motion.div>

        {error ? (
          <EmptyState
            className="mt-10 rounded-[22px] bg-surface-muted"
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
            className="mt-10 flex flex-col gap-4"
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

      <footer className="flex w-full max-w-[420px] items-center justify-between py-6 text-xs text-text-muted">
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
  );
}

export default OnboardingView;
