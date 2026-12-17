import React from "react";
import Link from "next/link";

interface DashboardStatCardProps {
  label: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  href?: string;
}

export function DashboardStatCard({
  label,
  value,
  subtitle,
  icon,
  href,
}: DashboardStatCardProps) {
  const content = (
    <article className="p-gutter-lg bg-light-surface-container-lowest rounded-DEFAULT border border-light-outline-variant flex flex-col justify-between gap-gutter-sm h-full hover:border-light-primary/60 transition-colors">
      <header className="flex items-center justify-between">
        <span className="font-label text-label-md uppercase text-light-on-surface-variant">
          {label}
        </span>
        {icon}
      </header>
      <div>
        <p className="font-headline text-headline-lg-mobile text-light-on-surface tabular-nums">
          {value}
        </p>
        {subtitle && (
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {subtitle}
          </p>
        )}
      </div>
    </article>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }
  return content;
}
