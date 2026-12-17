import { CustomerShell } from "@/components/layout/CustomerShell";
import { getServerStoreSettings } from "@/lib/services/server-data";

export const dynamic = "force-dynamic";

export default async function PrivacyPolicyPage() {
  const storeSettings = await getServerStoreSettings();

  return (
    <CustomerShell storeSettings={storeSettings}>
      <article className="px-gutter-lg pt-gutter-lg pb-gutter-xl max-w-3xl mx-auto w-full flex flex-col gap-gutter-md">
        <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
          Legal
        </span>
        <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
          Privacy Policy
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {storeSettings.store_name || "Brand Shopee"} respects your privacy.
          This website serves as a digital boutique catalogue for our physical
          retail store. We do not require customer registration, collect
          personal account details, process online payments, or collect
          shipping addresses.
        </p>
        <h2 className="font-headline text-headline-md text-light-on-surface pt-gutter-sm">
          Local Wishlist Storage
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          When you save items to your wishlist, the selected product IDs are
          stored locally in your browser&apos;s local storage on your current
          device. This data is not transmitted to create a customer account and
          can be cleared at any time from your browser settings.
        </p>
        <h2 className="font-headline text-headline-md text-light-on-surface pt-gutter-sm">
          Third-Party Links
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Our website includes links to external services such as Instagram,
          WhatsApp, and Google Maps. Your interactions with those external
          platforms are governed by their respective privacy policies.
        </p>
      </article>
    </CustomerShell>
  );
}
