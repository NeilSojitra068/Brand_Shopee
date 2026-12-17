"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "./Button";

export function LoadingState({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="py-12 px-gutter-lg flex flex-col items-center justify-center gap-gutter-md text-center">
      <div className="w-8 h-8 border-2 border-light-outline-variant border-t-light-primary rounded-full animate-spin" />
      <p className="font-body text-body-sm text-light-on-surface-variant">
        {message}
      </p>
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col bg-light-surface-container-low rounded-sm overflow-hidden border border-light-outline-variant/50 animate-pulse"
        >
          <div className="aspect-[3/4] bg-light-surface-container" />
          <div className="p-gutter-md flex flex-col gap-gutter-sm">
            <div className="h-3 w-12 bg-light-surface-container-high rounded" />
            <div className="h-4 w-3/4 bg-light-surface-container-high rounded" />
            <div className="h-4 w-1/2 bg-light-surface-container-high rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="py-12 px-gutter-xl rounded-sm bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col items-center justify-center text-center gap-gutter-sm">
      <h3 className="font-headline text-headline-md text-light-on-surface">
        {title}
      </h3>
      {description && (
        <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
          {description}
        </p>
      )}
      {action && <div className="pt-gutter-sm">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message = "Something went wrong while loading this content.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="py-10 px-gutter-xl rounded-sm bg-light-error-container/40 border border-light-error/30 flex flex-col items-center justify-center text-center gap-gutter-md">
      <AlertCircle className="w-7 h-7 text-light-error" />
      <p className="font-body text-body-md text-light-on-surface max-w-md">
        {message}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="w-4 h-4" />
          Try Again
        </Button>
      )}
    </div>
  );
}
