import type { ComponentProps } from "react";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
};

export function TextField({
  label,
  disabled,
  type = "text",
  className = "",
  ...props
}: TextFieldProps) {
  return (
    <label
      className={`flex w-90 max-w-full flex-col gap-2 font-sans text-foreground ${className}`}>
      <span
        className={`text-label ${disabled ? "text-foreground-secondary" : ""}`}>
        {label}
      </span>
      <input
        {...props}
        type={type}
        disabled={disabled}
        className="h-13 w-full min-w-0 rounded-2xl border border-outline-strong bg-surface px-4 text-body-default text-foreground placeholder:text-foreground-secondary focus:border-inverse focus:inset-ring-[0.5px] focus:inset-ring-inverse focus:outline-hidden disabled:cursor-not-allowed disabled:border-outline disabled:bg-muted disabled:text-foreground-tertiary disabled:placeholder:text-foreground-tertiary aria-invalid:border-status-danger aria-invalid:inset-ring-[0.5px] aria-invalid:inset-ring-status-danger aria-invalid:focus:border-status-danger aria-invalid:focus:inset-ring-status-danger"
      />
    </label>
  );
}
