"use client";

import React, { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import {
  addToWishlist,
  isProductWishlisted,
  removeFromWishlist,
  WISHLIST_UPDATED_EVENT,
} from "@/lib/services/wishlist";
import { useToast } from "@/components/common/ToastProvider";

interface WishlistButtonProps {
  productId: string;
  productName: string;
  initialSaved?: boolean;
  variant?: "icon" | "pill";
  onToggle?: (saved: boolean) => void;
}

export function WishlistButton({
  productId,
  productName,
  initialSaved = false,
  variant = "icon",
  onToggle,
}: WishlistButtonProps) {
  const [saved, setSaved] = useState(initialSaved);
  const { showToast } = useToast();

  useEffect(() => {
    setSaved(isProductWishlisted(productId));

    const handleSync = (e: Event) => {
      const ids = (e as CustomEvent<string[]>).detail;
      if (Array.isArray(ids)) {
        setSaved(ids.includes(productId));
      } else {
        setSaved(isProductWishlisted(productId));
      }
    };

    window.addEventListener(WISHLIST_UPDATED_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener(WISHLIST_UPDATED_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, [productId]);

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (saved) {
      removeFromWishlist(productId);
      setSaved(false);
      onToggle?.(false);
      showToast(`Removed ${productName} from wishlist.`, "info");
    } else {
      addToWishlist(productId);
      setSaved(true);
      onToggle?.(true);
      showToast(`Saved ${productName} to wishlist.`, "success");
    }
  }

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        aria-label={
          saved
            ? `Remove ${productName} from wishlist`
            : `Save ${productName} to wishlist`
        }
        className={`flex-1 min-h-12 px-gutter-md rounded-sm border inline-flex items-center justify-center gap-gutter-xs transition-colors duration-state-change ${
          saved
            ? "border-light-primary bg-light-surface-variant text-light-primary"
            : "border-light-on-surface text-light-on-surface hover:bg-light-surface-container-low"
        }`}
      >
        <Heart
          className={`w-[18px] h-[18px] ${saved ? "fill-light-primary text-light-primary" : ""}`}
        />
        <span className="font-label text-label-md uppercase">
          {saved ? "Saved" : "Save"}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={
        saved
          ? `Remove ${productName} from wishlist`
          : `Save ${productName} to wishlist`
      }
      className="w-11 h-11 rounded-full bg-light-surface-container-lowest/90 flex items-center justify-center transition-transform duration-state-change active:scale-95"
    >
      <Heart
        className={`w-[18px] h-[18px] ${
          saved
            ? "fill-light-primary text-light-primary"
            : "text-light-on-surface"
        }`}
      />
    </button>
  );
}
