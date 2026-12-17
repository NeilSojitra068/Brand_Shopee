import { ProductCard } from "./ProductCard";
import type { Product } from "@/types/database";

interface ProductGridProps {
  products: Product[];
  wishlistIds?: string[];
  onWishlistToggle?: (productId: string, saved: boolean) => void;
}

export function ProductGrid({
  products,
  wishlistIds = [],
  onWishlistToggle,
}: ProductGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md items-stretch">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isWishlisted={wishlistIds.includes(product.id)}
          onWishlistToggle={onWishlistToggle}
        />
      ))}
    </div>
  );
}
