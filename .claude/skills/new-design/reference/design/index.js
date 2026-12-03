/* Sistema de diseño — punto de entrada único (importa todo desde "@/design").
 * Guía de uso: SKILL.md de la skill new-design. */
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
