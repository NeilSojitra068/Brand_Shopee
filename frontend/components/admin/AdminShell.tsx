"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Shirt,
  Tag,
  Megaphone,
  Settings,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/common/ToastProvider";

const OWNER_NAV = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Shirt },
  { href: "/admin/brands", label: "Brands", icon: Tag },
  { href: "/admin/promotions", label: "Offers", icon: Megaphone },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const MOBILE_NAV = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Shirt },
  { href: "/admin/promotions", label: "Offers", icon: Megaphone },
  { href: "/admin/settings", label: "Studio", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let active = true;
    async function verifyOwner() {
      const supabase = createClient();
      if (!supabase) {
        // Dev fallback mode when Supabase is not configured yet
        if (active) setCheckingAuth(false);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "owner") {
        showToast("Owner access required.", "error");
        router.replace("/");
        return;
      }

      if (active) setCheckingAuth(false);
    }

    verifyOwner();
    return () => {
      active = false;
    };
  }, [router, showToast]);

  async function handleSignOut() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    showToast("Signed out of Owner Studio.", "info");
    router.push("/admin/login");
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-light-surface flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-light-outline-variant border-t-light-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-light-surface flex flex-col md:flex-row pb-20 md:pb-0">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-light-surface-container-low border-r border-light-outline-variant p-gutter-lg justify-between">
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex items-center gap-gutter-sm px-gutter-sm">
            <span className="font-label text-label-lg uppercase tracking-widest text-light-on-surface">
              BRAND SHOPEE
            </span>
            <span className="px-gutter-sm py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm uppercase">
              Owner
            </span>
          </div>

          <nav aria-label="Owner Navigation" className="flex flex-col gap-gutter-xs">
            {OWNER_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`min-h-[44px] px-gutter-md rounded-sm flex items-center gap-gutter-md font-label text-label-md uppercase tracking-wider transition-colors ${
                    active
                      ? "bg-light-primary text-light-on-primary"
                      : "text-light-on-surface hover:bg-light-surface-container"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-gutter-xs pt-gutter-lg border-t border-light-outline-variant/60">
          <Link
            href="/"
            className="min-h-[40px] px-gutter-md rounded-sm flex items-center gap-gutter-sm font-label text-label-md uppercase text-light-on-surface-variant hover:text-light-primary"
          >
            <ExternalLink className="w-4 h-4" />
            View Storefront
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-[40px] px-gutter-md rounded-sm flex items-center gap-gutter-sm font-label text-label-md uppercase text-light-error hover:bg-light-error-container/40 text-left"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        {/* Mobile Owner Header */}
        <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant/60 px-gutter-lg h-14 flex items-center justify-between md:hidden">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-label text-label-lg uppercase tracking-widest text-light-on-surface">
              BRAND SHOPEE
            </span>
            <span className="px-gutter-sm py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm uppercase">
              Owner
            </span>
          </div>
          <div className="flex items-center gap-1 -mr-2">
            <Link
              href="/admin/settings"
              aria-label="Store Settings"
              className="inline-flex items-center justify-center w-11 h-11 text-light-on-surface"
            >
              <Settings className="w-5 h-5" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign Out"
              className="inline-flex items-center justify-center w-11 h-11 text-light-error"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-5xl mx-auto px-gutter-lg pt-gutter-lg pb-gutter-xl">
          {children}
        </main>
      </div>

      {/* Mobile Owner Bottom Navigation */}
      <nav
        aria-label="Owner Mobile Navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-light-surface border-t border-light-outline-variant h-16 px-gutter-sm flex items-center justify-around md:hidden safe-area-bottom"
      >
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[64px] min-h-[44px] ${
                active ? "text-light-primary" : "text-light-on-surface-variant"
              }`}
            >
              <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2.25 : 1.75} />
              <span className="font-label text-label-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
