import { Button, EmptyState, IconCalendar, IconSearch, Panel, Skeleton } from "@/design";

export default { title: "Componentes/Superficies y estados" };

export const PanelElevado = {
  render: () => (
    <Panel title="Tu semana" description="4 materias sin choques" className="w-96">
      <p className="text-[15px] text-text-secondary">Contenido del panel.</p>
    </Panel>
  ),
};

export const PanelGris = {
  render: () => (
    <Panel tone="muted" className="w-96">
      <p className="text-[15px] text-text-secondary">Superficie suave, sin sombra.</p>
    </Panel>
  ),
};

export const Vacio = {
  render: () => (
    <EmptyState
      icon={<IconCalendar />}
      title="Todavía no hay horario"
      description="Elige tus materias y pulsa Generar."
    />
  ),
};

export const ConError = {
  render: () => (
    <EmptyState
      icon={<IconSearch />}
      title="Sin conexión con el servidor"
      description="No pudimos cargar las facultades."
      action={
        <Button variant="secondary" size="sm">
          Reintentar
        </Button>
      }
    />
  ),
};

export const Cargando = {
  render: () => (
    <div className="flex w-80 flex-col gap-3">
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-12 w-full rounded-xl" />
      <Skeleton className="h-12 w-full rounded-xl" />
      <Skeleton className="h-12 w-full rounded-xl" />
    </div>
  ),
};
