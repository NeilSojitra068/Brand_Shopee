import {
  MapPin,
  Phone,
  Clock,
  Navigation,
  MessageCircle,
  Instagram,
  Users,
  CalendarOff,
} from "lucide-react";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { SafeEditorialImage } from "@/components/common/SafeEditorialImage";
import {
  getServerActivePromotions,
  getServerStoreSettings,
} from "@/lib/services/server-data";

export const dynamic = "force-dynamic";

export default async function StorePage() {
  const [storeSettings, promotions] = await Promise.all([
    getServerStoreSettings(),
    getServerActivePromotions(),
  ]);

  const bannerPromo = promotions.find((p) => p.is_banner) ?? promotions[0] ?? null;
  const cleanPhone = storeSettings.phone.replace(/\s+/g, "");
  const cleanWhatsapp = storeSettings.whatsapp_number.replace(/\D/g, "");
  const mapsUrl = storeSettings.google_maps_url.trim();
  const instagramUrl = storeSettings.instagram_url.trim();
  const communityUrl = storeSettings.whatsapp_community_url.trim();

  return (
    <CustomerShell storeSettings={storeSettings} bannerPromo={bannerPromo}>
      <div className="px-gutter-lg pt-gutter-lg pb-gutter-xl flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
            Physical Boutique
          </span>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
            Visit {storeSettings.store_name}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Experience fabrics, embroidery, and personalized styling in person.
            All purchases are completed directly at our boutique counter.
          </p>
        </div>

        <div className="rounded-sm overflow-hidden border border-light-outline-variant bg-light-surface-container-low grid grid-cols-1 md:grid-cols-2">
          <div className="aspect-video md:aspect-auto bg-light-surface-container overflow-hidden">
            <SafeEditorialImage
              src={storeSettings.store_image_url}
              alt={`${storeSettings.store_name} boutique`}
              className="w-full h-full object-cover"
              fallbackLabel={storeSettings.store_name}
            />
          </div>

          <div className="p-gutter-xl flex flex-col gap-gutter-lg justify-between">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-start gap-gutter-sm">
                <MapPin className="w-5 h-5 text-light-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-label text-label-sm uppercase text-light-on-surface-variant">
                    Store Address
                  </p>
                  <p className="font-body text-body-md text-light-on-surface">
                    {storeSettings.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-gutter-sm">
                <Clock className="w-5 h-5 text-light-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-label text-label-sm uppercase text-light-on-surface-variant">
                    Opening Hours &amp; Working Days
                  </p>
                  <p className="font-body text-body-md text-light-on-surface">
                    {storeSettings.working_days} · {storeSettings.opening_time}{" "}
                    – {storeSettings.closing_time}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-gutter-sm">
                <CalendarOff className="w-5 h-5 text-light-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-label text-label-sm uppercase text-light-on-surface-variant">
                    Weekly Holiday
                  </p>
                  <p className="font-body text-body-md text-light-on-surface">
                    {storeSettings.weekly_holiday}
                  </p>
                </div>
              </div>

              {cleanPhone && (
                <div className="flex items-start gap-gutter-sm">
                  <Phone className="w-5 h-5 text-light-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-label text-label-sm uppercase text-light-on-surface-variant">
                      Contact Phone
                    </p>
                    <a
                      href={`tel:${cleanPhone}`}
                      className="font-body text-body-md text-light-primary tabular-nums hover:underline"
                    >
                      {storeSettings.phone}
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
              {cleanPhone && (
                <a
                  href={`tel:${cleanPhone}`}
                  className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md rounded-sm border border-light-on-surface text-light-on-surface font-label text-label-md uppercase hover:bg-light-surface-container"
                >
                  <Phone className="w-4 h-4" />
                  Call Store
                </a>
              )}
              {cleanWhatsapp && (
                <a
                  href={`https://wa.me/${cleanWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md rounded-sm border border-light-on-surface text-light-on-surface font-label text-label-md uppercase hover:bg-light-surface-container"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>
              )}
              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md rounded-sm bg-light-primary text-light-on-primary font-label text-label-md uppercase hover:bg-light-primary-container"
                >
                  <Navigation className="w-4 h-4" />
                  Directions
                </a>
              )}
            </div>
          </div>
        </div>

          {(instagramUrl || communityUrl) && (
            <div className="p-gutter-xl bg-light-surface-container rounded-sm flex flex-col gap-gutter-md items-center text-center">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Stay Connected
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
                Follow our latest arrivals and festive edits on Instagram or join our
                WhatsApp Community.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm w-full max-w-md">
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md uppercase"
                  >
                    <Instagram className="w-4 h-4" />
                    Visit Instagram
                  </a>
                )}
                {communityUrl && (
                  <a
                    href={communityUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md uppercase"
                  >
                    <Users className="w-4 h-4" />
                    Join WhatsApp Community
                  </a>
                )}
              </div>
            </div>
          )}
      </div>
    </CustomerShell>
  );
}
