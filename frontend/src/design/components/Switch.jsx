import { useId } from "react";
import { motion } from "framer-motion";
import { cx, spring } from "../cx.js";

/** Interruptor. Si recibe `label`, se dibuja como fila con texto y ayuda. */
export function Switch({ checked, onChange, label, description, disabled, className }) {
  const id = useId();
  const toggle = (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ? undefined : "Interruptor"}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={cx(
        "relative inline-flex h-[26px] w-[44px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-200",
        checked ? "bg-brand" : "bg-[#e9e9eb] dark:bg-[#39393d]",
        disabled && "opacity-40",
      )}
    >
      <motion.span
        animate={{ x: checked ? 18 : 0 }}
        transition={spring}
        className="size-[22px] rounded-full bg-white shadow-[0_2px_6px_rgb(0_0_0/0.18)]"
      />
    </button>
  );

  if (!label) return toggle;

  return (
    <div className={cx("flex items-center justify-between gap-6", className)}>
      <label htmlFor={id} className="min-w-0 cursor-pointer">
        <span className="block text-[15px] text-foreground">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-text-muted">{description}</span>}
      </label>
      {toggle}
    </div>
  );
}

export default Switch;
