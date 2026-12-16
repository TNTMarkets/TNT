import { type ComponentProps, useId } from "react";
import { Input } from "#shared/ui/input/Input.tsx";

type TextFieldProps = Omit<ComponentProps<typeof Input>, "variant"> & {
  label: string;
  helper?: string;
  error?: string;
};

export function TextField({
  label,
  helper,
  error,
  id,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  disabled,
  className = "",
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const message = error || helper;
  const messageId = `${inputId}-description`;
  const description =
    [describedBy, message ? messageId : undefined].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div
      className={`flex w-full min-w-0 flex-col gap-2 font-sans text-foreground ${className}`}>
      <label
        htmlFor={inputId}
        className={`text-label ${disabled ? "text-foreground-secondary" : ""}`}>
        {label}
      </label>
      <Input
        {...props}
        id={inputId}
        aria-describedby={description}
        aria-invalid={error ? true : invalid}
        disabled={disabled}
      />
      {message && (
        <p
          id={messageId}
          className={`text-small ${error ? "text-status-danger" : "text-foreground-secondary"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
