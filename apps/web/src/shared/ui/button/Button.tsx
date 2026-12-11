import type { ComponentProps } from "react";

export function ButtonPrimaryM({
  type = "button",
  className = "",
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-inverse px-5 font-sans text-label whitespace-nowrap text-inverse-foreground focus-visible:ring-2 focus-visible:ring-state-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-hidden enabled:hover:bg-state-primary-hover disabled:cursor-not-allowed disabled:bg-muted disabled:text-foreground-tertiary ${className}`}
    />
  );
}

export function ButtonPrimaryL({
  type = "button",
  className = "",
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex h-13 min-w-27.5 cursor-pointer items-center justify-center gap-2 rounded-full bg-inverse px-7 font-sans text-label-large whitespace-nowrap text-inverse-foreground focus-visible:ring-2 focus-visible:ring-state-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-hidden enabled:hover:bg-state-primary-hover disabled:cursor-not-allowed disabled:bg-muted disabled:text-foreground-tertiary ${className}`}
    />
  );
}

export function ButtonSecondaryM({
  type = "button",
  className = "",
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-surface px-5 font-sans text-label whitespace-nowrap text-foreground inset-ring inset-ring-outline focus-visible:ring-2 focus-visible:ring-state-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-hidden enabled:hover:bg-state-muted-hover enabled:hover:inset-ring-outline-strong disabled:cursor-not-allowed disabled:text-foreground-tertiary ${className}`}
    />
  );
}

export function ButtonSecondaryL({
  type = "button",
  className = "",
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex h-13 min-w-27.5 cursor-pointer items-center justify-center gap-2 rounded-full bg-surface px-7 font-sans text-label-large whitespace-nowrap text-foreground inset-ring inset-ring-outline focus-visible:ring-2 focus-visible:ring-state-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-hidden enabled:hover:bg-state-muted-hover enabled:hover:inset-ring-outline-strong disabled:cursor-not-allowed disabled:text-foreground-tertiary ${className}`}
    />
  );
}

export function ButtonAccentM({
  type = "button",
  className = "",
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-accent-fill px-5 font-sans text-label whitespace-nowrap text-inverse-foreground focus-visible:ring-2 focus-visible:ring-state-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-hidden enabled:hover:bg-state-accent-hover disabled:cursor-not-allowed disabled:bg-muted disabled:text-foreground-tertiary ${className}`}
    />
  );
}

export function ButtonAccentL({
  type = "button",
  className = "",
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex h-13 min-w-27.5 cursor-pointer items-center justify-center gap-2 rounded-full bg-accent-fill px-7 font-sans text-label-large whitespace-nowrap text-inverse-foreground focus-visible:ring-2 focus-visible:ring-state-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-hidden enabled:hover:bg-state-accent-hover disabled:cursor-not-allowed disabled:bg-muted disabled:text-foreground-tertiary ${className}`}
    />
  );
}

export function ButtonSoftM({
  type = "button",
  className = "",
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-muted px-5 font-sans text-label whitespace-nowrap text-foreground focus-visible:ring-2 focus-visible:ring-state-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-hidden enabled:hover:bg-state-muted-hover disabled:cursor-not-allowed disabled:text-foreground-tertiary ${className}`}
    />
  );
}

export function ButtonSoftL({
  type = "button",
  className = "",
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex h-13 min-w-27.5 cursor-pointer items-center justify-center gap-2 rounded-full bg-muted px-7 font-sans text-label-large whitespace-nowrap text-foreground focus-visible:ring-2 focus-visible:ring-state-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-hidden enabled:hover:bg-state-muted-hover disabled:cursor-not-allowed disabled:text-foreground-tertiary ${className}`}
    />
  );
}
