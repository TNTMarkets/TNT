import type { ComponentProps } from "react";
import { Input } from "#shared/ui/input/Input.tsx";

type SearchFieldProps = Omit<
  ComponentProps<typeof Input>,
  "type" | "variant"
> & {
  "aria-label": string;
};

export function SearchField({
  disabled,
  className = "",
  ...props
}: SearchFieldProps) {
  return (
    <div className={`relative w-full min-w-0 ${className}`}>
      <Input
        {...props}
        variant="search"
        type="search"
        disabled={disabled}
        className="pr-1.5 pl-12"
      />
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className={`pointer-events-none absolute top-1/2 left-4.5 -translate-y-1/2 ${disabled ? "text-foreground-tertiary" : "text-foreground-secondary"}`}>
        <circle cx="9.167" cy="9.167" r="5.833" />
        <path d="m13.75 13.75 2.92 2.92" />
      </svg>
    </div>
  );
}
