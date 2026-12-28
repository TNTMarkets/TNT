import type { ComponentProps } from "react";

const sizeClasses = {
  s: {
    root: "size-8 text-xs leading-none",
    online: "size-2.25 ring-2",
  },
  m: {
    root: "size-11 text-body-medium leading-none",
    online: "size-3 ring-2",
  },
  l: {
    root: "size-24 text-heading-h1 leading-none tracking-normal",
    online: "size-6.75 ring-3",
  },
};

type AvatarProps = Omit<ComponentProps<"span">, "children"> & {
  initials: string;
  size: keyof typeof sizeClasses;
  onlineLabel?: string;
};

export function Avatar({
  initials,
  size,
  onlineLabel,
  className = "",
  ...props
}: AvatarProps) {
  const classes = sizeClasses[size];

  return (
    <span
      {...props}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-tint-peach font-sans font-bold text-on-tint-accent ${classes.root} ${className}`}>
      {initials}
      {onlineLabel && (
        <span
          role="img"
          aria-label={onlineLabel}
          className={`absolute right-0 bottom-0 rounded-full bg-status-online ring-surface ${classes.online}`}
        />
      )}
    </span>
  );
}
