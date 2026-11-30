import type { ReactNode } from "react";
import { cn } from "cn";

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-border-strong bg-card flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center",
        className,
      )}
    >
      <div className="space-y-1">
        <p className="text-sm font-medium">{title}</p>
        {description ? (
          <p className="text-text-secondary max-w-md text-sm">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function ErrorState({
  title = "No se pudo cargar la información",
  description,
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="border-danger-border bg-danger-surface text-danger rounded-xl border p-4 text-sm">
      <p className="font-medium">{title}</p>
      {description ? <p className="mt-1">{description}</p> : null}
    </div>
  );
}
