"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Tag, Heart, MapPin } from "lucide-react";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/products", label: "Catalogue", icon: LayoutGrid },
  { href: "/offers", label: "Offers", icon: Tag },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/store", label: "Store", icon: MapPin },
];

export function MobileNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 inset-x-0 z-40 bg-light-surface border-t border-light-outline-variant h-16 px-gutter-sm flex items-center justify-around md:hidden safe-area-bottom"
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active =
          tab.href === "/"
            ? pathname === "/"
            : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] transition-colors duration-state-change ${
              active ? "text-light-primary" : "text-light-on-surface-variant"
            }`}
          >
            <Icon
              className={`w-[21px] h-[21px] ${active ? "fill-current/15" : ""}`}
              strokeWidth={active ? 2.25 : 1.75}
            />
            <span className="font-label text-label-sm">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
