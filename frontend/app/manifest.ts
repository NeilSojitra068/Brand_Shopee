import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Brand Shopee — Women's Ethnic Wear Boutique",
    short_name: "Brand Shopee",
    description:
      "Explore curated women's kurtis and ethnic wear from W, Biba, Wishful, and Jaipore. Browse online, shop in store.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF9F6",
    theme_color: "#602612",
    icons: [
      {
        src: "/icons/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
      },
      {
        src: "/icons/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
      },
    ],
  };
}
