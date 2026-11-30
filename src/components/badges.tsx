import { cn } from "cn";
import type { Rol } from "@/types/domain";
import { ROLE_LABELS } from "@/types/domain";

const ROLE_STYLES: Record<Rol, string> = {
  superadmin: "border-primary-200 bg-primary-100 text-primary-700",
  administrador: "border-info-border bg-info-surface text-info",
  colaborador: "border-border bg-surface-2 text-text-secondary",
  auditor: "border-neutral-border bg-neutral-surface text-neutral",
};

export function RolBadge({ rol }: { rol: Rol }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        ROLE_STYLES[rol],
      )}
    >
      {ROLE_LABELS[rol]}
    </span>
  );
}

export function EstadoBadge({
  activo,
  activoLabel = "Activo",
  inactivoLabel = "Inactivo",
}: {
  activo: boolean;
  activoLabel?: string;
  inactivoLabel?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        activo
          ? "border-success-border bg-success-surface text-success"
          : "border-danger-border bg-danger-surface text-danger",
      )}
    >
      {activo ? activoLabel : inactivoLabel}
    </span>
  );
}

export function MfaBadge({ habilitado }: { habilitado: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        habilitado
          ? "border-success-border bg-success-surface text-success"
          : "border-neutral-border bg-neutral-surface text-neutral",
      )}
    >
      {habilitado ? "MFA activo" : "Sin MFA"}
    </span>
  );
}

export function TempPasswordBadge({ pendiente }: { pendiente: boolean }) {
  if (!pendiente) {
    return null;
  }

  return (
    <span className="border-warning-border bg-warning-surface text-warning inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap">
      Clave temporal
    </span>
  );
}
