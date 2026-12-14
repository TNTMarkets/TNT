import type { ComponentProps } from "react";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
};

export function TextField({
  label,
  type = "text",
  className = "",
  ...props
}: TextFieldProps) {
  return (
    <label
      className={`flex w-90 max-w-full flex-col gap-2 font-sans text-foreground ${className}`}>
      <span className="text-label">{label}</span>
      <input
        {...props}
        type={type}
        className="h-13 w-full min-w-0 rounded-2xl border border-outline-strong bg-surface px-4 text-body-default text-foreground placeholder:text-search-placeholder"
      />
    </label>
  );
}
