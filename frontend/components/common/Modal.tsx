"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  variant?: "center" | "bottom-sheet";
}

export function Modal({
  open,
  onClose,
  title,
  children,
  variant = "center",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title ?? "Dialog"}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-light-on-surface/50 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={
          variant === "bottom-sheet"
            ? "w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-t-xl md:rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl safe-area-bottom"
            : "w-[calc(100%-2rem)] max-w-md max-h-[88vh] overflow-y-auto rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl m-auto"
        }
      >
        {title && (
          <div className="flex items-center justify-between border-b border-light-outline-variant/60 pb-gutter-md mb-gutter-lg">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="w-10 h-10 -mr-2 inline-flex items-center justify-center rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
