"use client";

import React from "react";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export function Select({
  label,
  error,
  className = "",
  id,
  children,
  ...props
}: SelectProps) {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-gutter-xs">
      {label && (
        <label
          htmlFor={selectId}
          className="font-label text-label-md text-light-on-surface"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-lowest border text-body-md text-light-on-surface focus:outline-none focus:ring-1 ${
          error
            ? "border-light-error focus:border-light-error focus:ring-light-error"
            : "border-light-outline-variant focus:border-light-primary focus:ring-light-primary"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p className="font-body text-body-sm text-light-error">{error}</p>
      )}
    </div>
  );
}
