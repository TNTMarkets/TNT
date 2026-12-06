import type { ComponentProps, ReactNode } from "react";

type IconButtonProps = ComponentProps<"button"> & {
  "aria-label": string;
  children: ReactNode;
  count?: number;
};

export function IconButton({
  children,
  count,
  type = "button",
  className = "",
  ...props
}: IconButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-muted text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inverse disabled:cursor-not-allowed ${className}`}>
      <span
        aria-hidden="true"
        className="inline-flex size-5 items-center justify-center">
        {children}
      </span>
      {count !== undefined && (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 left-7 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-brand-orange px-1.25 font-sans text-badge text-inverse-foreground ring-2 ring-surface">
          {count}
        </span>
      )}
    </button>
  );
}
