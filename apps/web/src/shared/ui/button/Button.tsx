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
      className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-inverse px-5 font-sans text-label whitespace-nowrap text-inverse-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inverse disabled:cursor-not-allowed disabled:bg-muted disabled:text-foreground-tertiary ${className}`}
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
      className={`inline-flex h-13 min-w-27.5 cursor-pointer items-center justify-center gap-2 rounded-full bg-inverse px-7 font-sans text-label-large whitespace-nowrap text-inverse-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inverse disabled:cursor-not-allowed disabled:bg-muted disabled:text-foreground-tertiary ${className}`}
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
      className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-surface px-5 font-sans text-label whitespace-nowrap text-foreground inset-ring inset-ring-outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inverse disabled:cursor-not-allowed disabled:text-foreground-tertiary ${className}`}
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
      className={`inline-flex h-13 min-w-27.5 cursor-pointer items-center justify-center gap-2 rounded-full bg-surface px-7 font-sans text-label-large whitespace-nowrap text-foreground inset-ring inset-ring-outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inverse disabled:cursor-not-allowed disabled:text-foreground-tertiary ${className}`}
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
      className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-5 font-sans text-label whitespace-nowrap text-inverse-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inverse disabled:cursor-not-allowed disabled:bg-muted disabled:text-foreground-tertiary ${className}`}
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
      className={`inline-flex h-13 min-w-27.5 cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-7 font-sans text-label-large whitespace-nowrap text-inverse-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inverse disabled:cursor-not-allowed disabled:bg-muted disabled:text-foreground-tertiary ${className}`}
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
      className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-muted px-5 font-sans text-label whitespace-nowrap text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inverse disabled:cursor-not-allowed disabled:text-foreground-tertiary ${className}`}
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
      className={`inline-flex h-13 min-w-27.5 cursor-pointer items-center justify-center gap-2 rounded-full bg-muted px-7 font-sans text-label-large whitespace-nowrap text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inverse disabled:cursor-not-allowed disabled:text-foreground-tertiary ${className}`}
    />
  );
}
