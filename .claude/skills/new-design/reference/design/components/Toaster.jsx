import { Toaster as HotToaster, resolveValue, toast } from "react-hot-toast";
import { motion } from "framer-motion";
import { cx } from "../cx.js";
import { IconAlert, IconCheck } from "../icons.jsx";

/*
 * Avisos del diseño: una píldora sobre la superficie elevada, arriba al centro.
 * - Ícono en círculo según el tipo: éxito (check con el acento), error ("!" en rojo),
 *   cargando (giro). Los avisos simples no llevan ícono.
 * - Botón de acción opcional (`action: { label, onClick }`, ej. "Deshacer") con el acento.
 * - Entra desde arriba con un resorte creciendo apenas; sale subiendo y desvaneciéndose.
 * Se lanzan con `notify` (design/notify.js) o con `toast` de react-hot-toast.
 */
const enter = { type: "spring", bounce: 0.25, duration: 0.45 };

function ToastIcon({ type }) {
  if (type === "success") {
    return (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand">
        <IconCheck className="size-3.5" strokeWidth="3" />
      </span>
    );
  }
  if (type === "error") {
    return (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive text-white">
        <IconAlert className="size-4" strokeWidth="2.75" />
      </span>
    );
  }
  if (type === "loading") {
    return (
      <span className="size-5 shrink-0 animate-spin rounded-full border-2 border-text-muted border-r-transparent" />
    );
  }
  return null;
}

function ToastView({ t }) {
  const action = t.action;
  return (
    <motion.div
      {...t.ariaProps}
      initial={{ opacity: 0, y: -14, scale: 0.92 }}
      animate={
        t.visible
          ? { opacity: 1, y: 0, scale: 1, transition: enter }
          : { opacity: 0, y: -10, scale: 0.96, transition: { duration: 0.16, ease: "easeIn" } }
      }
      className={cx(
        "pointer-events-auto flex max-w-[min(420px,calc(100vw-32px))] items-center gap-3 rounded-full bg-surface-raised py-2.5 pl-3 shadow-[var(--shadow-floating)] dark:bg-[#2c2c2e]",
        action ? "pr-2" : "pr-5",
        t.type === "blank" && !action && "pl-5",
      )}
    >
      <ToastIcon type={t.type} />
      <span className="min-w-0 text-[15px] font-medium text-foreground">
        {resolveValue(t.message, t)}
      </span>
      {action && (
        <button
          type="button"
          onClick={() => {
            action.onClick?.();
            toast.dismiss(t.id);
          }}
          className="ml-1 shrink-0 rounded-full px-3 py-1 text-[15px] font-semibold text-brand hover:bg-hover"
        >
          {action.label}
        </button>
      )}
    </motion.div>
  );
}

/** Contenedor de avisos. Ponlo una vez en la raíz de la página. */
export function Toaster() {
  return (
    <HotToaster
      position="top-center"
      gutter={10}
      containerStyle={{ top: 16 }}
      toastOptions={{ duration: 3000 }}
    >
      {(t) => <ToastView t={t} />}
    </HotToaster>
  );
}

export default Toaster;
