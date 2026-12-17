"use client";

import React, { useRef, useState } from "react";
import { X, Maximize2, ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductImage } from "@/types/database";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeImages =
    images.length > 0
      ? images
      : [
          {
            id: "placeholder",
            product_id: "",
            image_url: "",
            storage_path: null,
            is_cover: true,
            sort_order: 0,
            created_at: "",
          },
        ];

  function handleScroll() {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    if (clientWidth > 0) {
      setActiveIndex(Math.round(scrollLeft / clientWidth));
    }
  }

  function goToIndex(idx: number) {
    const clamped = Math.max(0, Math.min(safeImages.length - 1, idx));
    setActiveIndex(clamped);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        left: clamped * scrollRef.current.clientWidth,
        behavior: "smooth",
      });
    }
  }

  return (
    <>
      <section aria-label="Product photographs" className="relative w-full">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
        >
          {safeImages.map((img, idx) => (
            <div
              key={img.id}
              onClick={() => img.image_url && setLightboxOpen(true)}
              className="w-full shrink-0 snap-center aspect-[3/4] md:aspect-[4/5] bg-light-surface-container cursor-zoom-in relative"
            >
              {img.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={img.image_url}
                  alt={`${productName} view ${idx + 1}`}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-label text-label-md uppercase text-light-on-surface-variant">
                  No Photograph Available
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Fullscreen button */}
        {safeImages[activeIndex]?.image_url && (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="View full screen"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-light-surface/90 text-light-on-surface flex items-center justify-center border border-light-outline-variant/60"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        )}

        {/* Desktop Arrows */}
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goToIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous photo"
              className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-light-surface/90 text-light-on-surface items-center justify-center disabled:opacity-30"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => goToIndex(activeIndex + 1)}
              disabled={activeIndex === safeImages.length - 1}
              aria-label="Next photo"
              className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-light-surface/90 text-light-on-surface items-center justify-center disabled:opacity-30"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Gallery Dots & Counter */}
        {safeImages.length > 1 && (
          <>
            <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-1.5 pointer-events-none">
              {safeImages.map((img, idx) => (
                <span
                  key={img.id}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeIndex
                      ? "w-5 bg-light-on-surface"
                      : "w-1.5 bg-light-on-surface/35"
                  }`}
                />
              ))}
            </div>
            <span className="absolute bottom-3 right-3 px-gutter-sm py-0.5 rounded-full bg-light-surface/90 font-mono text-mono-md text-light-on-surface tabular-nums">
              {activeIndex + 1} / {safeImages.length}
            </span>
          </>
        )}
      </section>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && safeImages[activeIndex]?.image_url && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full screen product image"
          className="fixed inset-0 z-50 bg-light-on-surface/95 flex flex-col items-center justify-center p-gutter-lg"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close full screen image"
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-light-surface/15 text-light-on-primary flex items-center justify-center"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="relative max-w-2xl max-h-[82vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={safeImages[activeIndex].image_url}
              alt={`${productName} full view`}
              className="max-h-[82vh] w-auto object-contain rounded-sm"
            />
          </div>

          {safeImages.length > 1 && (
            <div
              className="flex items-center gap-gutter-md mt-gutter-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => goToIndex(activeIndex - 1)}
                disabled={activeIndex === 0}
                className="w-10 h-10 rounded-full bg-light-surface/15 text-light-on-primary flex items-center justify-center disabled:opacity-30"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="font-mono text-mono-md text-light-on-primary tabular-nums">
                {activeIndex + 1} / {safeImages.length}
              </span>
              <button
                type="button"
                onClick={() => goToIndex(activeIndex + 1)}
                disabled={activeIndex === safeImages.length - 1}
                className="w-10 h-10 rounded-full bg-light-surface/15 text-light-on-primary flex items-center justify-center disabled:opacity-30"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
