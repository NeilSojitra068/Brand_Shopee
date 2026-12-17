import type { ProductSizeCode } from "@/types/database";

export const STANDARD_SIZES: { code: ProductSizeCode; defaultBust: number }[] = [
  { code: "XS", defaultBust: 34 },
  { code: "S", defaultBust: 36 },
  { code: "M", defaultBust: 38 },
  { code: "L", defaultBust: 40 },
  { code: "XL", defaultBust: 42 },
  { code: "XXL", defaultBust: 44 },
  { code: "XXXL", defaultBust: 46 },
];

export interface PriceRangeOption {
  id: string;
  label: string;
  min: number | null;
  max: number | null;
}

// Non-overlapping boundaries:
// Less than ₹500: < 500
// ₹500–₹1,000: >= 500 && < 1000
// ₹1,000–₹1,500: >= 1000 && < 1500
// ₹1,500–₹2,500: >= 1500 && < 2500
// ₹2,500–₹3,500: >= 2500 && < 3500
// ₹3,500–₹5,000: >= 3500 && < 5000
// ₹5,000+: >= 5000
export const PRICE_RANGES: PriceRangeOption[] = [
  { id: "under-500", label: "Less than ₹500", min: null, max: 500 },
  { id: "500-1000", label: "₹500–₹1,000", min: 500, max: 1000 },
  { id: "1000-1500", label: "₹1,000–₹1,500", min: 1000, max: 1500 },
  { id: "1500-2500", label: "₹1,500–₹2,500", min: 1500, max: 2500 },
  { id: "2500-3500", label: "₹2,500–₹3,500", min: 2500, max: 3500 },
  { id: "3500-5000", label: "₹3,500–₹5,000", min: 3500, max: 5000 },
  { id: "5000-plus", label: "₹5,000+", min: 5000, max: null },
];

export function matchesPriceRange(price: number, rangeId: string): boolean {
  const range = PRICE_RANGES.find((r) => r.id === rangeId);
  if (!range) return true;
  if (range.min !== null && price < range.min) return false;
  if (range.max !== null && price >= range.max) return false;
  return true;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function calculateDiscountPercent(
  sellingPrice: number,
  originalPrice: number | null
): number | null {
  if (!originalPrice || originalPrice <= sellingPrice) return null;
  return Math.round(((originalPrice - sellingPrice) / originalPrice) * 100);
}
