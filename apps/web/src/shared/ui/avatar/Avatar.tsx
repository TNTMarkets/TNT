import type { ComponentProps } from "react";

const sizeClasses = {
  l: {
    root: "size-24 text-heading-h1 leading-none tracking-normal",
    online: "size-6.75 ring-3",
  },
};

type AvatarProps = Omit<ComponentProps<"span">, "children"> & {
  initials: string;
  size?: keyof typeof sizeClasses;
  onlineLabel?: string;
};

export function Avatar({
  initials,
  size = "l",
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
