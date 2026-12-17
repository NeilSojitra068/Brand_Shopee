import React from "react";
import Link from "next/link";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { MobileNavigation } from "./MobileNavigation";
import type { Promotion, StoreSettings } from "@/types/database";

interface CustomerShellProps {
  storeSettings: StoreSettings;
  bannerPromo?: Promotion | null;
  hideBottomNav?: boolean;
  children: React.ReactNode;
}

export function CustomerShell({
  storeSettings,
  bannerPromo,
  hideBottomNav = false,
  children,
}: CustomerShellProps) {
  return (
    <div className="min-h-screen w-full bg-light-surface flex flex-col pb-20 md:pb-0">
      {bannerPromo && (
        <div className="bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm text-center">
          {bannerPromo.link_url ? (
            <Link
              href={bannerPromo.link_url}
              className="font-label text-label-sm uppercase tracking-widest hover:underline"
            >
              {bannerPromo.title}
            </Link>
          ) : (
            <p className="font-label text-label-sm uppercase tracking-widest">
              {bannerPromo.title}
            </p>
          )}
        </div>
      )}

      <Header storeSettings={storeSettings} />

      <main className="flex-1 w-full max-w-6xl mx-auto flex flex-col">
        {children}
      </main>

      <Footer storeSettings={storeSettings} />

      {!hideBottomNav && <MobileNavigation />}
    </div>
  );
}
