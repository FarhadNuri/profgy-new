import React from "react";
import clsx from "clsx";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost";
  size?: "default" | "sm";
  icon?: React.ReactNode;
}

export function Button({
  children,
  variant = "primary",
  size = "default",
  icon,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        "group relative inline-flex items-center justify-center gap-2.5 font-semibold font-ui rounded-btn overflow-hidden transition-all duration-200 active:scale-[0.97]",
        size === "sm" ? "px-5 py-2 text-sm" : "px-6 py-3.5 text-base",
        variant === "primary" &&
          "bg-white text-black hover:text-white shadow-lg hover:shadow-glow hover:-translate-y-0.5",
        variant === "ghost" &&
          "bg-transparent text-ink border-2 border-ink hover:border-primary hover:text-white",
        className
      )}
      {...props}
    >
      {variant === "primary" && (
        <span
          className="absolute inset-0 bg-primary translate-y-[101%] group-hover:translate-y-0 transition-transform duration-350 ease-reveal -z-0"
          aria-hidden="true"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
        {icon && (
          <span className="transition-transform duration-300 group-hover:translate-x-1">
            {icon}
          </span>
        )}
      </span>
    </button>
  );
}
