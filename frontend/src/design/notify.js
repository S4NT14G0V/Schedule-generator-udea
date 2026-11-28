/* Avisos (los dibuja <Toaster /> de design/components/Toaster.jsx). */
import toast from "react-hot-toast";

/**
 * notify("Texto")                 aviso simple
 * notify.success("…") / .error("…")
 * notify.undo("Quitaste X", fn)  aviso con botón "Deshacer" (5 s)
 */
export const notify = Object.assign((message, opts) => toast(message, opts), {
  success: (message, opts) => toast.success(message, opts),
  error: (message, opts) => toast.error(message, opts),
  undo: (message, onUndo, opts) =>
    toast(message, { duration: 5000, ...opts, action: { label: "Deshacer", onClick: onUndo } }),
  dismiss: (id) => toast.dismiss(id),
});

export default notify;
