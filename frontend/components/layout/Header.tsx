"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, Heart, X, MapPin, Tag, Grid, Sparkles } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import type { StoreSettings } from "@/types/database";

interface HeaderProps {
  storeSettings: StoreSettings;
}

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Sparkles },
  { href: "/products", label: "Catalogue", icon: Grid },
  { href: "/brands", label: "Brands", icon: Tag },
  { href: "/offers", label: "Offers", icon: Tag },
  { href: "/store", label: "Visit Store", icon: MapPin },
];

export function Header({ storeSettings }: HeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/60 px-gutter-lg h-14 flex items-center justify-between">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="inline-flex items-center justify-center w-11 h-11 -ml-2 text-light-on-surface hover:text-light-primary md:hidden"
          >
            <Menu className="w-[22px] h-[22px]" />
          </button>
          <BrandLogo
            storeName={storeSettings.store_name}
            logoUrl={storeSettings.logo_url}
          />
        </div>

        {/* Desktop Navigation */}
        <nav
          aria-label="Main Navigation"
          className="hidden md:flex items-center gap-gutter-xl"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`font-label text-label-md uppercase tracking-wider transition-colors duration-state-change ${
                  active
                    ? "text-light-primary border-b border-light-primary pb-0.5"
                    : "text-light-on-surface-variant hover:text-light-primary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 -mr-2">
          <Link
            href="/products"
            aria-label="Search catalogue"
            className="inline-flex items-center justify-center w-11 h-11 text-light-on-surface hover:text-light-primary"
          >
            <Search className="w-[21px] h-[21px]" />
          </Link>
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="inline-flex items-center justify-center w-11 h-11 text-light-on-surface hover:text-light-primary"
          >
            <Heart className="w-[21px] h-[21px]" />
          </Link>
        </div>
      </header>

      {/* Mobile Slide-Over Menu Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 md:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] h-full bg-light-surface border-r border-light-outline-variant p-gutter-xl flex flex-col justify-between"
          >
            <div className="flex flex-col gap-gutter-xl">
              <div className="flex items-center justify-between border-b border-light-outline-variant/60 pb-gutter-md">
                <BrandLogo
                  storeName={storeSettings.store_name}
                  logoUrl={storeSettings.logo_url}
                />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="w-10 h-10 -mr-2 inline-flex items-center justify-center text-light-on-surface"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex flex-col gap-gutter-xs">
                {NAV_LINKS.map((link) => {
                  const Icon = link.icon;
                  const active =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`min-h-[44px] px-gutter-md rounded-sm flex items-center gap-gutter-md font-label text-label-lg uppercase tracking-wider ${
                        active
                          ? "bg-light-secondary-container text-light-primary"
                          : "text-light-on-surface hover:bg-light-surface-container-low"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {link.label}
                    </Link>
                  );
                })}
                <Link
                  href="/wishlist"
                  onClick={() => setDrawerOpen(false)}
                  className="min-h-[44px] px-gutter-md rounded-sm flex items-center gap-gutter-md font-label text-label-lg uppercase tracking-wider text-light-on-surface hover:bg-light-surface-container-low"
                >
                  <Heart className="w-4 h-4" />
                  Wishlist
                </Link>
              </nav>
            </div>

            <div className="pt-gutter-lg border-t border-light-outline-variant/60 flex flex-col gap-gutter-xs text-body-sm text-light-on-surface-variant">
              <p className="font-label text-label-sm uppercase text-light-primary">
                Boutique Hours
              </p>
              <p>
                {storeSettings.working_days} · {storeSettings.opening_time} –{" "}
                {storeSettings.closing_time}
              </p>
              <p>{storeSettings.weekly_holiday} Closed</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
