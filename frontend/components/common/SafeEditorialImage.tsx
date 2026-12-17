"use client";

import React, { useState } from "react";

interface SafeEditorialImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeEditorialImage({
  src,
  alt,
  className = "w-full h-full object-cover",
  fallbackLabel,
}: SafeEditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        aria-label={alt}
        role="img"
        className="w-full h-full bg-gradient-to-br from-light-primary-container via-light-primary to-light-on-surface flex items-center justify-center p-gutter-xl"
      >
        {fallbackLabel && (
          <span className="font-headline italic text-headline-md text-light-on-primary/70 text-center">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
