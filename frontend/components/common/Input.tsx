"use client";

import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({
  label,
  error,
  hint,
  className = "",
  id,
  ...props
}: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-gutter-xs">
      {label && (
        <label
          htmlFor={inputId}
          className="font-label text-label-md text-light-on-surface"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-lowest border text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-1 ${
          error
            ? "border-light-error focus:border-light-error focus:ring-light-error"
            : "border-light-outline-variant focus:border-light-primary focus:ring-light-primary"
        } ${className}`}
        {...props}
      />
      {hint && !error && (
        <p className="font-body text-body-sm text-light-on-surface-variant">
          {hint}
        </p>
      )}
      {error && (
        <p className="font-body text-body-sm text-light-error">{error}</p>
      )}
    </div>
  );
}
