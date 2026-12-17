import type { ComponentProps } from "react";

const variantClasses = {
  field:
    "h-13 rounded-2xl border border-outline-strong bg-surface focus:border-inverse focus:inset-ring-[0.5px] focus:inset-ring-inverse disabled:border-outline disabled:bg-muted aria-invalid:border-status-danger aria-invalid:inset-ring-[0.5px] aria-invalid:inset-ring-status-danger aria-invalid:focus:border-status-danger aria-invalid:focus:inset-ring-status-danger aria-invalid:focus-visible:inset-ring-1",
  search:
    "h-12 rounded-full bg-muted focus-visible:ring-2 focus-visible:ring-state-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:inset-ring disabled:inset-ring-outline",
};

type InputProps = ComponentProps<"input"> & {
  variant?: keyof typeof variantClasses;
};

export function Input({
  variant = "field",
  type = "text",
  className = "",
  ...props
}: InputProps) {
  return (
    <input
      {...props}
      type={type}
      className={`w-full min-w-0 px-4 font-sans text-body-default text-foreground placeholder:text-foreground-secondary focus:outline-hidden disabled:cursor-not-allowed disabled:text-foreground-tertiary disabled:placeholder:text-foreground-tertiary max-sm:text-(length:--text-body-large) ${variantClasses[variant]} ${className}`}
    />
  );
}
