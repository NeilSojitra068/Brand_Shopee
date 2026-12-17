import type {
  Brand,
  Product,
  Promotion,
  StoreSettings,
} from "@/types/database";

// Development-only fallback used ONLY when NEXT_PUBLIC_SUPABASE_URL / ANON_KEY are not yet set.
// Production always queries Supabase directly.

const now = new Date().toISOString();

export const DEV_BRANDS: Brand[] = [
  {
    id: "brand-w",
    name: "W",
    slug: "w",
    tagline: "Contemporary",
    description: "Modern silhouettes, structured kurtis, and effortless office-to-festive ethnic wear.",
    logo_url: null,
    is_featured: true,
    is_active: true,
    display_order: 1,
    created_at: now,
    updated_at: now,
  },
  {
    id: "brand-biba",
    name: "Biba",
    slug: "biba",
    tagline: "Festive Craft",
    description: "Iconic Indian festive anarkalis, embroidered sets, and vibrant celebratory weaves.",
    logo_url: null,
    is_featured: true,
    is_active: true,
    display_order: 2,
    created_at: now,
    updated_at: now,
  },
  {
    id: "brand-wishful",
    name: "Wishful",
    slug: "wishful",
    tagline: "Evening Edit",
    description: "Opulent zari, silk blends, and statement occasion wear for weddings and receptions.",
    logo_url: null,
    is_featured: true,
    is_active: true,
    display_order: 3,
    created_at: now,
    updated_at: now,
  },
  {
    id: "brand-jaipore",
    name: "Jaipore",
    slug: "jaipore",
    tagline: "Handblock",
    description: "Breathable artisanal cotton kurtis crafted with authentic Rajasthani handblock prints.",
    logo_url: null,
    is_featured: true,
    is_active: true,
    display_order: 4,
    created_at: now,
    updated_at: now,
  },
];

export const DEV_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Ivory Chanderi Zari Straight Kurti",
    slug: "ivory-chanderi-zari-straight-kurti",
    brand_id: "brand-w",
    brand: DEV_BRANDS[0],
    selling_price: 2499,
    original_price: 3299,
    description:
      "Soft ivory Chanderi silk-blend kurti featuring delicate tonal zari embroidery along the neckline and three-quarter sleeves. Tailored for effortless daytime festivities.",
    fabric: "Chanderi Silk",
    colour: "Ivory & Gold",
    style: "Straight Cut",
    collection: "Festive Chanderi & Silk",
    status: "available",
    is_featured: true,
    created_at: now,
    updated_at: now,
    images: [
      {
        id: "img-1a",
        product_id: "prod-1",
        image_url:
          "https://lh3.googleusercontent.com/aida/ALJJyrAxpwnmYGuXjGqLOtFJMYJmoWjCU--ikkFAo6l_NnolKMG-dR_Xle2peEA5GvnYDcsSD4cw50qrkto6TBt6bR_en-YdXQKdxZPsamObIGtjSz8PuLaFw5KxDVRTzZtz-m53Mw-p_yh0yX_mnMuzqC0x47MEJMi86JzUVyRYzugFpfpKJiKR4J3RpZ2TVUeNOI2QWuX9Edmz4Lg0bTT3L9uvu032Aghuq3ty1QrGNqUbEmW9h7dythBZfJD5fqVt",
        storage_path: null,
        is_cover: true,
        sort_order: 0,
        created_at: now,
      },
      {
        id: "img-1b",
        product_id: "prod-1",
        image_url:
          "https://lh3.googleusercontent.com/aida/ALJJyrAovcLMjxf74Yu3sIW1ezLTF8XAS-mkmodj73P3gdmvflF6ZYNVKlzefzrsQXU8CwC3kuis0Ls_UUXkEcwyDi7EKVi73SpzFkRDGdHNbsunepWabNZPOkJAo6gBwfxU2gJ7juKWf1SaEsAqFdZRWSxMFLRgN_PuL9rjxrj26jfxeD_2g7FK6n-L9w9-EkDenuaO3zaiKHzi6LkchJHcjlgMjZmMyVoU0oVmwNasZi9qxQ_HF2uosQXG1wIrQH3kxUzk",
        storage_path: null,
        is_cover: false,
        sort_order: 1,
        created_at: now,
      },
    ],
    sizes: [
      { id: "s-1-xs", product_id: "prod-1", size: "XS", bust_inches: 34, is_available: true },
      { id: "s-1-s", product_id: "prod-1", size: "S", bust_inches: 36, is_available: true },
      { id: "s-1-m", product_id: "prod-1", size: "M", bust_inches: 38, is_available: true },
      { id: "s-1-l", product_id: "prod-1", size: "L", bust_inches: 40, is_available: false },
      { id: "s-1-xl", product_id: "prod-1", size: "XL", bust_inches: 42, is_available: true },
    ],
  },
  {
    id: "prod-2",
    name: "Terracotta Block-Print Anarkali",
    slug: "terracotta-block-print-anarkali",
    brand_id: "brand-biba",
    brand: DEV_BRANDS[1],
    selling_price: 3899,
    original_price: 4599,
    description:
      "Rich terracotta flared Anarkali adorned with traditional Rajasthani block motifs and subtle gota patti edging along the hem.",
    fabric: "Cotton Mulmul",
    colour: "Terracotta",
    style: "Flared Anarkali",
    collection: "Flared Anarkalis",
    status: "available",
    is_featured: true,
    created_at: now,
    updated_at: now,
    images: [
      {
        id: "img-2a",
        product_id: "prod-2",
        image_url:
          "https://lh3.googleusercontent.com/aida/ALJJyrATln_UtD0uSWZg8URn9ZP7Iwgh6-w-KUbElHkKYJhlqljN8vsrh7wBVNlZxCnpm96ZVTkZToXlnPm_KsTiS5YgEX54wXAcIvn_Cm0ne1K720mI7U5Bu2pmJH_Rz7HFGmwsfd0hbVy90K937fk49rmWuHi7AHpTWYpyWHab87YJ8Sy-9SI2gb0N3Rhk9nnd0mcXg5wqF0RXou1y5CeyEp3ikyOL-wriF4bB94_YKz23dmZTMACUmBP8skJJbnfNj6gcgg",
        storage_path: null,
        is_cover: true,
        sort_order: 0,
        created_at: now,
      },
    ],
    sizes: [
      { id: "s-2-m", product_id: "prod-2", size: "M", bust_inches: 38, is_available: true },
      { id: "s-2-l", product_id: "prod-2", size: "L", bust_inches: 40, is_available: true },
      { id: "s-2-xl", product_id: "prod-2", size: "XL", bust_inches: 42, is_available: true },
    ],
  },
  {
    id: "prod-3",
    name: "Emerald Zari Festive Kurta",
    slug: "emerald-zari-festive-kurta",
    brand_id: "brand-wishful",
    brand: DEV_BRANDS[2],
    selling_price: 4599,
    original_price: 5499,
    description:
      "Lustrous emerald silk-viscose festive kurta detailed with antique gold zari yoke work, ideal for evening celebrations.",
    fabric: "Silk Viscose",
    colour: "Emerald Green",
    style: "A-Line Festive",
    collection: "Festive Chanderi & Silk",
    status: "available",
    is_featured: true,
    created_at: now,
    updated_at: now,
    images: [
      {
        id: "img-3a",
        product_id: "prod-3",
        image_url:
          "https://lh3.googleusercontent.com/aida/ALJJyrDkvVl0RvtwOjhzo_RxspsOO_04LvoRq1Ov6Lt0RB-z8Vwlke1nLkf7fXEipv0h1uJhxUZMkEwG4SFY1ntvN1pta4GDGCXExj13NAAPka9T62vOCkwNhozxc80hLAxV3qpuPTM8dEG8ZRwsV2_2JT0CZ_gnecdwAd1DO11pOsjnXYA6iL9lN5cHaxNXr33Hck07duqS68Wtq49zVAmifkXqkKk_lTyx49jRj5MMd_vmH6GXVjkRv8Da6WbRj_LzBA",
        storage_path: null,
        is_cover: true,
        sort_order: 0,
        created_at: now,
      },
    ],
    sizes: [
      { id: "s-3-s", product_id: "prod-3", size: "S", bust_inches: 36, is_available: true },
      { id: "s-3-m", product_id: "prod-3", size: "M", bust_inches: 38, is_available: true },
      { id: "s-3-l", product_id: "prod-3", size: "L", bust_inches: 40, is_available: true },
    ],
  },
  {
    id: "prod-4",
    name: "Mustard Jaipuri Block Kurti",
    slug: "mustard-jaipuri-block-kurti",
    brand_id: "brand-jaipore",
    brand: DEV_BRANDS[3],
    selling_price: 1799,
    original_price: null,
    description:
      "Sunlit mustard pure cotton kurti hand-printed in Jaipur with breathable comfort for everyday elegance and workwear.",
    fabric: "Pure Cotton",
    colour: "Mustard Yellow",
    style: "Straight Cut",
    collection: "Workwear Cotton",
    status: "available",
    is_featured: true,
    created_at: now,
    updated_at: now,
    images: [
      {
        id: "img-4a",
        product_id: "prod-4",
        image_url:
          "https://lh3.googleusercontent.com/aida/ALJJyrAdu5x3U3s6-2ootXOy0PrmjXfmNTZ6LuCWGjDg47ZpSlxVIqY7Q9D9d2UVOHLLnvabOgsXXhzwXak_1XJ5qLdpOyKAs1Ixe9W4lizK6Th5X9Y1_J0b2vyBO1BGf4P_HEu2ZDFUTHmfo79x_W_T-MUY0GDSdIODzDCWIFUwSuqIrwP2qyphqnvads2j1uRECit-tJQRyLaBgS9Yyd2mtTuIU3SEX9eslsFK7Jc900jdkWZtshHsbGLpYooLHVBoZQ",
        storage_path: null,
        is_cover: true,
        sort_order: 0,
        created_at: now,
      },
    ],
    sizes: [
      { id: "s-4-s", product_id: "prod-4", size: "S", bust_inches: 36, is_available: true },
      { id: "s-4-m", product_id: "prod-4", size: "M", bust_inches: 38, is_available: true },
      { id: "s-4-l", product_id: "prod-4", size: "L", bust_inches: 40, is_available: true },
      { id: "s-4-xl", product_id: "prod-4", size: "XL", bust_inches: 42, is_available: true },
    ],
  },
];

export const DEV_PROMOTIONS: Promotion[] = [
  {
    id: "promo-1",
    title: "Up to 40% Off Selected Biba & W Styles",
    description:
      "Exclusive end-of-season savings available exclusively at our physical store counter.",
    badge_text: "THIS WEEK ONLY · IN BOUTIQUE",
    image_url:
      "https://lh3.googleusercontent.com/aida/ALJJyrB-s1sHgT1_FAbWV7HMV7oTH6QiE6DFRnd1FRCJSiDn7gxpPPEOb9rKWzXSa2Y67Tqhg8dPBN1LWBQu_PftNj1iUBAvKtpCjzwGnNjoN_32etGISlLcm23DsLW4nYsVofqDMJLpG8RkU1v6GcUuaTNitGut4IjbF4yAeQogpHXj7rCRvD_9LzRUpBeYI-hH8GUwvI5YjZIQccLnLDkPzoX__j_trSCdurQP-IrFWhWfkVKxVVYMri1DaNhj",
    link_url: "/products?brand=biba",
    start_date: null,
    end_date: null,
    status: "published",
    is_banner: true,
    created_at: now,
    updated_at: now,
  },
];

export const DEV_STORE_SETTINGS: StoreSettings = {
  id: 1,
  store_name: "Brand Shopee",
  tagline: "Women's Ethnic Wear Boutique · Browse Online, Shop In Store",
  address: "Shop No. 14, Heritage Arcade, MG Road, Bengaluru 560001",
  phone: "+91 98765 00000",
  whatsapp_number: "919876500000",
  whatsapp_community_url: "https://chat.whatsapp.com/brandshopee-community",
  instagram_url: "https://instagram.com/brandshopee",
  google_maps_url: "https://maps.google.com/?q=MG+Road+Bengaluru",
  opening_time: "10:30 AM",
  closing_time: "8:30 PM",
  working_days: "Tue – Sun",
  weekly_holiday: "Monday",
  logo_url: null,
  store_image_url:
    "https://lh3.googleusercontent.com/aida/ALJJyrBH7DUgmU9OZZNCciZqKifXo3X2g0CTAfu9JvEdbrQmdduarSHeGlbMQqZxVtA0WYrcbhWkPexdylzXt-eEYHejRS1wEo0ti7L7VQVs2GENOQf4PYz-UQFwHyaSFN7xKubvxFf2G46CSrQs8MNnRteC73zG9NjC6g5CkWS0mfB9hvS3IeUOjGkDwdS1x_DyKlfHVnJmup1v3ZoxPOI7xVkdv4UP_hQm6nAJoglnvSPVAdHUIO9zXzZrZi8CYA",
  updated_at: now,
};
