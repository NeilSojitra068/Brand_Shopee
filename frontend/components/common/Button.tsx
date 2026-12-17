"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  className = "",
  children,
  type = "button",
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-gutter-xs rounded-sm font-label uppercase tracking-wider transition-colors duration-state-change disabled:opacity-50 disabled:cursor-not-allowed";

  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
      "bg-light-primary text-light-on-primary hover:bg-light-primary-container",
    secondary:
      "bg-light-secondary-container text-light-on-secondary-container hover:opacity-90",
    outline:
      "border border-light-on-surface bg-transparent text-light-on-surface hover:bg-light-surface-container-low",
    danger: "bg-light-error text-light-on-error hover:opacity-90",
    ghost:
      "bg-transparent text-light-on-surface hover:bg-light-surface-container-low",
  };

  const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
    sm: "min-h-[38px] px-gutter-md py-gutter-xs text-label-sm",
    md: "min-h-[44px] px-gutter-lg py-gutter-sm text-label-md",
    lg: "min-h-[48px] px-gutter-xl py-gutter-md text-label-lg",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${
        fullWidth ? "w-full" : ""
      } ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
