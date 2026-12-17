import Link from "next/link";

interface BrandLogoProps {
  storeName?: string;
  logoUrl?: string | null;
  href?: string;
}

export function BrandLogo({
  storeName = "BRAND SHOPEE",
  logoUrl,
  href = "/",
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-gutter-sm font-label text-label-lg uppercase tracking-widest text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
    >
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoUrl}
          alt={storeName}
          className="h-7 w-auto object-contain"
        />
      ) : null}
      <span>{storeName}</span>
    </Link>
  );
}
