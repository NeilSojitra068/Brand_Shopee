import type { Metadata, Viewport } from "next";
import { Playfair, Poppins, Source_Code_Pro } from "next/font/google";
import { ToastProvider } from "@/components/common/ToastProvider";
import { ServiceWorkerRegistrar } from "@/components/common/ServiceWorkerRegistrar";
import "./globals.css";

const playfair = Playfair({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-poppins",
  display: "swap",
});

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-source-code-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Brand Shopee — Women's Ethnic Wear Boutique",
  description:
    "Explore curated women's kurtis and ethnic wear from W, Biba, Wishful, and Jaipore. Browse online, experience the fabric in our physical boutique.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Brand Shopee",
  },
};

export const viewport: Viewport = {
  themeColor: "#602612",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${poppins.variable} ${sourceCodePro.variable}`}
    >
      <body className="bg-light-surface text-light-on-surface font-body antialiased">
        <ToastProvider>
          <ServiceWorkerRegistrar />
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
