import { Building2, Database, ShieldCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getFoundationStatus } from "@/features/foundation/queries";
import { getAppClaims } from "@/lib/auth";
import { formatBusinessDate, todayBusinessDate } from "@/lib/dates";
import { ROLE_LABELS } from "@/types/domain";

export const metadata = { title: "Panel" };

export default async function DashboardPage() {
  const user = await getAppClaims();
  const status = await getFoundationStatus();
  const today = formatBusinessDate(todayBusinessDate());

  return (
    <div className="space-y-6">
      <PageHeader
        title="Panel"
        description={`Hoy es ${today} (America/Bogota). Estado de la fundación del sistema.`}
      />

      {!status.schemaReady ? (
        <div className="border-warning-border bg-warning-surface text-warning flex gap-3 rounded-xl border p-4">
          <TriangleAlert
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm">
            <p className="font-medium">El esquema base aún no está aplicado</p>
            <p className="text-warning/90">
              La sesión funciona, pero todavía no existen locales, perfiles ni
              políticas RLS. Ejecuta los scripts de{" "}
              <code className="rounded bg-white/60 px-1 py-0.5 text-xs">
                .supabase_sql
              </code>{" "}
              en orden y luego revisa el{" "}
              <Link
                href="/configuracion/estado"
                className="font-medium underline underline-offset-4"
              >
                estado del sistema
              </Link>
              .
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="ring-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Sesión</CardTitle>
            <ShieldCheck className="text-success size-4" aria-hidden="true" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-text-muted text-xs">Correo</p>
              <p className="truncate text-sm font-medium">
                {user?.email ?? "Sin correo"}
              </p>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-text-muted text-xs">Rol</span>
              <Badge
                variant="secondary"
                className="border-primary-200 bg-primary-100 text-primary-700 border"
              >
                {user?.rol ? ROLE_LABELS[user.rol] : "Sin asignar"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Local</CardTitle>
            <Building2 className="text-primary-500 size-4" aria-hidden="true" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-text-muted text-xs">Identificador</p>
              <p className="truncate font-mono text-sm">
                {user?.localId ?? "Sin local asignado"}
              </p>
            </div>
            <p className="text-text-muted text-xs leading-relaxed">
              {user?.localId
                ? "Todas las consultas quedan limitadas a este local por RLS."
                : "El administrador debe asignar el local en app_metadata para operar."}
            </p>
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Base de datos</CardTitle>
            <Database className="text-primary-500 size-4" aria-hidden="true" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-text-muted text-xs">Esquema base</p>
              <p className="text-sm font-medium">
                {status.schemaReady ? "Aplicado" : "Pendiente"}
              </p>
            </div>
            {status.schemaReady ? (
              <p className="text-text-muted text-xs">
                {status.locales === 0
                  ? "No hay locales registrados todavía."
                  : `${status.locales} local(es) registrado(s).`}
              </p>
            ) : (
              <p className="text-text-muted text-xs leading-relaxed">
                Tabla <code className="text-[11px]">locales</code> no
                encontrada. Código: {status.schemaCode ?? "sin conexión"}.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Siguiente en la fundación (F1)</CardTitle>
          <CardDescription>
            El orden importa: primero datos y permisos, después pantallas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="grid gap-3 text-sm sm:grid-cols-2">
            {[
              "Esquema multi-local: locales, perfiles, consecutivos.",
              "RLS base y funciones helper con pruebas por rol.",
              "Auditoría append-only y triggers en tablas críticas.",
              "Storage privado con compresión y URLs firmadas.",
            ].map((item, index) => (
              <li key={item} className="flex gap-3">
                <span className="bg-surface-2 text-text-secondary flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                  {index + 1}
                </span>
                <span className="text-text-secondary">{item}</span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
