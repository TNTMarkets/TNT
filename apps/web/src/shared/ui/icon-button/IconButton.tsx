import type { ComponentProps, ReactNode } from "react";

type IconButtonProps = ComponentProps<"button"> & {
  "aria-label": string;
  children: ReactNode;
};

export function IconButton({
  children,
  type = "button",
  className = "",
  ...props
}: IconButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-muted text-foreground focus-visible:ring-2 focus-visible:ring-state-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-hidden enabled:not-aria-disabled:hover:bg-state-muted-hover disabled:cursor-not-allowed disabled:text-foreground-tertiary aria-disabled:cursor-not-allowed aria-disabled:text-foreground-tertiary ${className}`}>
      <span
        aria-hidden="true"
        className="inline-flex size-5 items-center justify-center">
        {children}
      </span>
    </button>
  );
}
