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
      className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-inverse px-5 font-sans text-label whitespace-nowrap text-inverse-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inverse disabled:cursor-not-allowed ${className}`}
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
      className={`inline-flex h-13 cursor-pointer items-center justify-center gap-2 rounded-full bg-inverse px-7 font-sans text-label-large whitespace-nowrap text-inverse-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inverse disabled:cursor-not-allowed ${className}`}
    />
  );
}
