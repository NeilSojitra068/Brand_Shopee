import type { ProductStatus } from "@/types/database";

const STATUS_STYLES: Record<ProductStatus, { label: string; classes: string }> = {
  available: {
    label: "Available",
    classes: "bg-light-tertiary-container text-light-on-tertiary-container",
  },
  sold: {
    label: "Sold",
    classes: "bg-light-error-container text-light-on-error-container",
  },
  hidden: {
    label: "Hidden",
    classes: "bg-light-surface-container-high text-light-on-surface-variant",
  },
  draft: {
    label: "Draft",
    classes: "bg-light-secondary-container text-light-on-secondary-container",
  },
};

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  const cfg = STATUS_STYLES[status] ?? STATUS_STYLES.draft;
  return (
    <span
      className={`px-1.5 py-0.5 rounded-sm font-label text-label-sm uppercase ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}
