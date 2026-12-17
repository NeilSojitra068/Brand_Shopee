"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { useToast } from "@/components/common/ToastProvider";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const router = useRouter();
  const { showToast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const supabase = createClient();
    if (!supabase) {
      showToast("Entering Owner Studio in preview mode (Supabase not configured).", "info");
      router.push("/admin/dashboard");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        setErrorMsg(error?.message ?? "Invalid credentials.");
        return;
      }

      const { data: profile, error: profError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profError || profile?.role !== "owner") {
        await supabase.auth.signOut();
        setErrorMsg("This account does not have Owner Studio permissions.");
        return;
      }

      showToast("Welcome back to Owner Studio.", "success");
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-light-surface flex flex-col items-center justify-center px-gutter-lg py-gutter-xl">
      <div className="w-full max-w-md p-gutter-xl rounded-sm bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-gutter-xs text-light-primary">
            <Lock className="w-4 h-4" />
            <span className="font-label text-label-sm uppercase tracking-widest">
              Brand Shopee · Owner Studio
            </span>
          </div>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
            Owner Sign In
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Private management access for the Brand Shopee store owner.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-gutter-md rounded-sm bg-light-error-container text-light-on-error-container font-body text-body-sm"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <Input
            label="Owner Email"
            type="email"
            required
            autoComplete="email"
            placeholder="owner@brandshopee.in"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button type="submit" fullWidth size="lg" loading={loading}>
            Sign In to Studio
          </Button>
        </form>

        <div className="pt-gutter-md border-t border-light-outline-variant/60 text-center">
          <Link
            href="/"
            className="font-label text-label-md uppercase text-light-on-surface-variant hover:text-light-primary"
          >
            ← Return to Customer Website
          </Link>
        </div>
      </div>
    </div>
  );
}
