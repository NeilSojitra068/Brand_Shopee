"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Upload } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { ErrorState, LoadingState } from "@/components/common/States";
import { useToast } from "@/components/common/ToastProvider";
import {
  getStoreSettings,
  updateStoreSettings,
} from "@/lib/services/store-settings";
import { uploadImageToStorage } from "@/lib/services/storage";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [storeName, setStoreName] = useState("Brand Shopee");
  const [tagline, setTagline] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [whatsappCommunityUrl, setWhatsappCommunityUrl] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");
  const [openingTime, setOpeningTime] = useState("");
  const [closingTime, setClosingTime] = useState("");
  const [workingDays, setWorkingDays] = useState("");
  const [weeklyHoliday, setWeeklyHoliday] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [storeImageUrl, setStoreImageUrl] = useState("");

  const { showToast } = useToast();

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const s = await getStoreSettings();
      setStoreName(s.store_name);
      setTagline(s.tagline ?? "");
      setAddress(s.address);
      setPhone(s.phone);
      setWhatsappNumber(s.whatsapp_number);
      setWhatsappCommunityUrl(s.whatsapp_community_url);
      setInstagramUrl(s.instagram_url);
      setGoogleMapsUrl(s.google_maps_url);
      setOpeningTime(s.opening_time);
      setClosingTime(s.closing_time);
      setWorkingDays(s.working_days);
      setWeeklyHoliday(s.weekly_holiday);
      setLogoUrl(s.logo_url ?? "");
      setStoreImageUrl(s.store_image_url ?? "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load store settings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  async function handleUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    target: "logo" | "store"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await uploadImageToStorage(file, "store");
      if (target === "logo") setLogoUrl(res.image_url);
      else setStoreImageUrl(res.image_url);
      showToast("Image uploaded. Save settings to apply.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Upload failed.",
        "error"
      );
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateStoreSettings({
        store_name: storeName.trim(),
        tagline: tagline.trim() || null,
        address: address.trim(),
        phone: phone.trim(),
        whatsapp_number: whatsappNumber.trim(),
        whatsapp_community_url: whatsappCommunityUrl.trim(),
        instagram_url: instagramUrl.trim(),
        google_maps_url: googleMapsUrl.trim(),
        opening_time: openingTime.trim(),
        closing_time: closingTime.trim(),
        working_days: workingDays.trim(),
        weekly_holiday: weeklyHoliday.trim(),
        logo_url: logoUrl.trim() || null,
        store_image_url: storeImageUrl.trim() || null,
      });
      showToast("Store settings updated.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not save settings.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell>
      <div className="max-w-2xl flex flex-col gap-gutter-lg">
        <div>
          <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
            Configuration
          </span>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
            Store Settings
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Updates appear across the customer website, footer, and Visit Our Store page.
          </p>
        </div>

        {loading ? (
          <LoadingState message="Loading store settings..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadSettings} />
        ) : (
          <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
            <Input
              label="Store Name"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
            />
            <Input
              label="Tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
            />

            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-md text-light-on-surface">
                Full Store Address
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-body-md"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <Input
                label="Contact Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Input
                label="WhatsApp Direct Number"
                hint="Digits with country code, e.g. 919876500000"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
              />
            </div>

            <Input
              label="WhatsApp Community Invite URL"
              type="url"
              value={whatsappCommunityUrl}
              onChange={(e) => setWhatsappCommunityUrl(e.target.value)}
            />
            <Input
              label="Instagram Profile URL"
              type="url"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
            />
            <Input
              label="Google Maps Directions URL"
              type="url"
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
            />

            <div className="grid grid-cols-2 gap-gutter-md">
              <Input
                label="Opening Time"
                value={openingTime}
                onChange={(e) => setOpeningTime(e.target.value)}
              />
              <Input
                label="Closing Time"
                value={closingTime}
                onChange={(e) => setClosingTime(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <Input
                label="Working Days"
                value={workingDays}
                onChange={(e) => setWorkingDays(e.target.value)}
              />
              <Input
                label="Weekly Holiday"
                value={weeklyHoliday}
                onChange={(e) => setWeeklyHoliday(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-xs">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Boutique Logo
                </span>
                {logoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt="Store logo"
                    className="h-12 w-auto object-contain self-start border border-light-outline-variant p-1 rounded-sm"
                  />
                )}
                <label className="min-h-[44px] px-gutter-md rounded-sm border border-light-outline-variant inline-flex items-center gap-gutter-xs cursor-pointer font-label text-label-md uppercase hover:bg-light-surface-container-low self-start">
                  <Upload className="w-4 h-4" />
                  Upload Logo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUpload(e, "logo")}
                  />
                </label>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Storefront Photograph
                </span>
                {storeImageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={storeImageUrl}
                    alt="Storefront"
                    className="h-16 w-24 object-cover border border-light-outline-variant rounded-sm"
                  />
                )}
                <label className="min-h-[44px] px-gutter-md rounded-sm border border-light-outline-variant inline-flex items-center gap-gutter-xs cursor-pointer font-label text-label-md uppercase hover:bg-light-surface-container-low self-start">
                  <Upload className="w-4 h-4" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUpload(e, "store")}
                  />
                </label>
              </div>
            </div>

            <div className="pt-gutter-md">
              <Button type="submit" size="lg" loading={saving}>
                Save Store Settings
              </Button>
            </div>
          </form>
        )}
      </div>
    </AdminShell>
  );
}
