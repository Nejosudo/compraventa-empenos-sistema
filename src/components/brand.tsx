import { cn } from "cn";

export function Brand({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className="bg-primary-600 text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold shadow-[0_1px_2px_rgba(23,32,51,0.12)]"
      >
        CV
      </span>
      {compact ? null : (
        <span className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight">
            Compraventa
          </span>
          <span className="text-text-muted text-xs">Sistema de gestión</span>
        </span>
      )}
    </div>
  );
}
