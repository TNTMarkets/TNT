import type { ComponentProps } from "react";

type CountBadgeProps = Omit<ComponentProps<"span">, "children"> & {
  count: number;
};

export function CountBadge({
  count,
  className = "",
  ...props
}: CountBadgeProps) {
  return (
    <span
      {...props}
      className={`inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-accent-fill px-1.25 font-sans text-badge text-inverse-foreground ring-2 ring-surface ${className}`}>
      {count}
    </span>
  );
}
