import Link from "next/link";
import { formatINR } from "@/lib/constants";
import { WishlistButton } from "./WishlistButton";
import type { Product } from "@/types/database";

interface ProductCardProps {
  product: Product;
  isWishlisted?: boolean;
  onWishlistToggle?: (productId: string, saved: boolean) => void;
}

export function ProductCard({
  product,
  isWishlisted = false,
  onWishlistToggle,
}: ProductCardProps) {
  const coverImage =
    product.images?.find((img) => img.is_cover)?.image_url ??
    product.images?.[0]?.image_url;

  const availableSizes = (product.sizes ?? [])
    .filter((s) => s.is_available)
    .map((s) => s.size);

  return (
    <article className="group flex flex-col bg-light-surface-container-low rounded-sm overflow-hidden border border-light-outline-variant/50 h-full hover:border-light-outline transition-colors duration-state-change">
      <div className="relative aspect-[3/4] bg-light-surface-container overflow-hidden">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          {coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverImage}
              alt={`${product.name} by ${product.brand?.name ?? "Brand Shopee"}`}
              loading="lazy"
              className="w-full h-full object-cover object-top transition-transform duration-surface-enter group-hover:scale-[1.02]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-light-on-surface-variant font-label text-label-sm uppercase">
              No Image
            </div>
          )}
        </Link>
        <div className="absolute top-1.5 right-1.5">
          <WishlistButton
            productId={product.id}
            productName={product.name}
            initialSaved={isWishlisted}
            onToggle={
              onWishlistToggle
                ? (saved) => onWishlistToggle(product.id, saved)
                : undefined
            }
          />
        </div>
      </div>

      <Link
        href={`/products/${product.slug}`}
        className="p-gutter-md flex flex-col gap-gutter-xs flex-1 justify-between"
      >
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-light-primary">
            {product.brand?.name ?? "Boutique"}
          </span>
          <h3 className="font-body text-title-md text-light-on-surface line-clamp-1">
            {product.name}
          </h3>
        </div>

        <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
          <div className="flex items-baseline gap-gutter-sm flex-wrap">
            <span className="font-body text-body-md font-medium text-light-on-surface tabular-nums">
              {formatINR(product.selling_price)}
            </span>
            {product.original_price &&
              product.original_price > product.selling_price && (
                <span className="font-body text-body-sm text-light-on-surface-variant line-through tabular-nums">
                  {formatINR(product.original_price)}
                </span>
              )}
          </div>
          {availableSizes.length > 0 && (
            <span className="font-mono text-mono-md text-light-on-surface-variant truncate">
              {availableSizes.join(" · ")}
            </span>
          )}
        </div>
      </Link>
    </article>
  );
}
