import type { ComponentProps } from "react";

type SearchFieldProps = Omit<ComponentProps<"input">, "type"> & {
  "aria-label": string;
};

export function SearchField({
  disabled,
  className = "",
  ...props
}: SearchFieldProps) {
  return (
    <div className={`relative w-130 max-w-full ${className}`}>
      <input
        {...props}
        type="search"
        disabled={disabled}
        className="h-12 w-full min-w-0 rounded-full bg-muted pr-1.5 pl-12 font-sans text-body-default text-foreground placeholder:text-foreground-secondary focus-visible:ring-2 focus-visible:ring-state-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-hidden disabled:cursor-not-allowed disabled:text-foreground-tertiary disabled:inset-ring disabled:inset-ring-outline disabled:placeholder:text-foreground-tertiary"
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
