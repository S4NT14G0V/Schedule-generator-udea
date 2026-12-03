/* Nuevo diseño — punto de entrada único de componentes.
 * Guía de uso: SKILL.md de la skill new-design (.agents/skills/new-design)
 * Cada componente tiene su historia en src/stories/. */
export { cx, spring } from "./cx.js";
export * from "./icons.jsx";

export { Button } from "./components/Button.jsx";
export { IconButton } from "./components/IconButton.jsx";
export { Tip } from "./components/Tip.jsx";
export { SearchField } from "./components/SearchField.jsx";
export { SegmentedControl } from "./components/SegmentedControl.jsx";
export { Switch } from "./components/Switch.jsx";
export { Select } from "./components/Select.jsx";
export { Panel } from "./components/Panel.jsx";
export { Menu } from "./components/Menu.jsx";
export { Skeleton, EmptyState } from "./components/Feedback.jsx";
export { Toaster } from "./components/Toaster.jsx";
export { notify } from "./notify.js";
export {
  MorphDialog,
  MorphDialogTrigger,
  MorphDialogContent,
  MorphDialogClose,
  MorphDialogTitle,
  MorphShared,
  MorphFade,
  MorphSettledGate,
  MorphAfterClose,
} from "./components/MorphDialog.jsx";

export { SubjectRow } from "./schedule/SubjectRow.jsx";
export { SubjectGroupsRow, GroupOption } from "./schedule/SubjectGroupsRow.jsx";
export { SubjectGroupsMorph } from "./schedule/SubjectGroupsMorph.jsx";
export { WeekGrid, EventDetails } from "./schedule/WeekGrid.jsx";
export { SchedulePager } from "./schedule/SchedulePager.jsx";
export * from "./schedule/colors.js";
