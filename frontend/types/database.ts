export type ProductSizeCode = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "XXXL";

export type ProductStatus = "available" | "sold" | "hidden" | "draft";

export type PromotionStatus = "draft" | "published" | "inactive";

export type UserRole = "customer" | "owner";

export interface Brand {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  product_count?: number;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  storage_path: string | null;
  is_cover: boolean;
  sort_order: number;
  created_at: string;
}

export interface ProductSize {
  id: string;
  product_id: string;
  size: ProductSizeCode;
  bust_inches: number;
  is_available: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand_id: string;
  brand?: Brand;
  selling_price: number;
  original_price: number | null;
  description: string | null;
  fabric: string | null;
  colour: string | null;
  style: string | null;
  collection: string | null;
  status: ProductStatus;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  images?: ProductImage[];
  sizes?: ProductSize[];
}

export interface Promotion {
  id: string;
  title: string;
  description: string | null;
  badge_text: string | null;
  image_url: string | null;
  link_url: string | null;
  start_date: string | null;
  end_date: string | null;
  status: PromotionStatus;
  is_banner: boolean;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface StoreSettings {
  id: number;
  store_name: string;
  tagline: string | null;
  address: string;
  phone: string;
  whatsapp_number: string;
  whatsapp_community_url: string;
  instagram_url: string;
  google_maps_url: string;
  opening_time: string;
  closing_time: string;
  working_days: string;
  weekly_holiday: string;
  logo_url: string | null;
  store_image_url: string | null;
  updated_at: string;
}

export interface DashboardStats {
  totalProducts: number;
  availableProducts: number;
  soldProducts: number;
  hiddenProducts: number;
  draftProducts: number;
  totalBrands: number;
  activePromotions: number;
}
