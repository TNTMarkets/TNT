import type { ComponentProps } from "react";

const variantClasses = {
  primary:
    "bg-inverse text-inverse-foreground enabled:not-aria-disabled:hover:bg-state-primary-hover disabled:bg-muted aria-disabled:bg-muted",
  secondary:
    "bg-surface text-foreground inset-ring inset-ring-outline enabled:not-aria-disabled:hover:bg-state-muted-hover enabled:not-aria-disabled:hover:inset-ring-outline-strong",
  accent:
    "bg-accent-fill text-inverse-foreground enabled:not-aria-disabled:hover:bg-state-accent-hover disabled:bg-muted aria-disabled:bg-muted",
  soft: "bg-muted text-foreground enabled:not-aria-disabled:hover:bg-state-muted-hover",
};

const sizeClasses = {
  m: "h-11 px-5 text-label",
  l: "h-13 min-w-27.5 px-7 text-label-large",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variantClasses;
  size?: keyof typeof sizeClasses;
};

export function Button({
  variant = "primary",
  size = "m",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-sans whitespace-nowrap focus-visible:ring-2 focus-visible:ring-state-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-hidden disabled:cursor-not-allowed disabled:text-foreground-tertiary aria-disabled:cursor-not-allowed aria-disabled:text-foreground-tertiary ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    />
  );
}
