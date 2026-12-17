import Link from "next/link";
import { MapPin, Phone, Clock, Instagram, MessageCircle } from "lucide-react";
import type { StoreSettings } from "@/types/database";

interface FooterProps {
  storeSettings: StoreSettings;
}

export function Footer({ storeSettings }: FooterProps) {
  return (
    <footer className="px-gutter-lg py-gutter-xl mt-gutter-lg border-t border-light-outline-variant/60 bg-light-surface-container-low/60">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-gutter-xl text-left">
        <div className="flex flex-col gap-gutter-xs">
          <p className="font-label text-label-lg uppercase tracking-widest text-light-on-surface">
            {storeSettings.store_name}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant max-w-xs">
            {storeSettings.tagline ??
              "Women's Ethnic Wear Boutique · Browse Online, Shop In Store"}
          </p>
        </div>

        <div className="flex flex-col gap-gutter-xs text-body-sm text-light-on-surface-variant">
          <p className="font-label text-label-sm uppercase text-light-primary mb-1">
            Boutique &amp; Hours
          </p>
          <p className="flex items-start gap-gutter-xs">
            <MapPin className="w-4 h-4 text-light-primary shrink-0 mt-0.5" />
            <span>{storeSettings.address}</span>
          </p>
          <p className="flex items-center gap-gutter-xs">
            <Clock className="w-4 h-4 text-light-primary shrink-0" />
            <span>
              {storeSettings.working_days} · {storeSettings.opening_time} –{" "}
              {storeSettings.closing_time} ({storeSettings.weekly_holiday} Closed)
            </span>
          </p>
          {storeSettings.phone.trim() && (
            <a
              href={`tel:${storeSettings.phone.replace(/\s+/g, "")}`}
              className="flex items-center gap-gutter-xs hover:text-light-primary tabular-nums"
            >
              <Phone className="w-4 h-4 text-light-primary shrink-0" />
              <span>{storeSettings.phone}</span>
            </a>
          )}
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <p className="font-label text-label-sm uppercase text-light-primary">
            Connect &amp; Legal
          </p>
          <div className="flex flex-wrap gap-gutter-md font-label text-label-md">
            {storeSettings.instagram_url && (
              <a
                href={storeSettings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-light-on-surface hover:text-light-primary"
              >
                <Instagram className="w-4 h-4" />
                Instagram
              </a>
            )}
            {storeSettings.whatsapp_community_url && (
              <a
                href={storeSettings.whatsapp_community_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-light-on-surface hover:text-light-primary"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Community
              </a>
            )}
            {storeSettings.google_maps_url && (
              <a
                href={storeSettings.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-light-on-surface hover:text-light-primary"
              >
                <MapPin className="w-4 h-4" />
                Directions
              </a>
            )}
          </div>
          <div className="flex items-center gap-gutter-md pt-gutter-xs font-body text-body-sm text-light-on-surface-variant">
            <Link href="/privacy-policy" className="hover:text-light-primary underline-offset-2 hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-light-primary underline-offset-2 hover:underline">
              Terms &amp; Conditions
            </Link>
            <Link href="/admin/login" className="hover:text-light-primary underline-offset-2 hover:underline">
              Owner Studio
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
