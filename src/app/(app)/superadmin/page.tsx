import Link from "next/link";
import {
  Activity,
  Building2,
  CircleDollarSign,
  Database,
  ShieldAlert,
  ShoppingCart,
  Users,
  Wallet,
} from "lucide-react";

import { ErrorState } from "@/components/feedback/states";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getDashboardSuperadmin } from "@/features/superadmin/queries";
import { requireSuperadmin } from "@/lib/auth/guards";
import { formatDateTime } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Panel global" };

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function EstadoBadge({ estado }: { estado: string }) {
  const styles =
    estado === "activo"
      ? "border-success-border bg-success-surface text-success"
      : estado === "suspendido"
        ? "border-warning-border bg-warning-surface text-warning"
        : "border-neutral-border bg-neutral-surface text-neutral";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${styles}`}
    >
      {estado}
    </span>
  );
}

export default async function SuperadminPanelPage() {
  await requireSuperadmin();
  const { data, error } = await getDashboardSuperadmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Panel global"
        description="Locales, usuarios y operación de toda la plataforma."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/superadmin/locales">Gestionar locales</Link>
          </Button>
        }
      />

      {error || !data ? (
        <ErrorState
          title="No pudimos cargar el panel global"
          description={error ?? "Intenta de nuevo."}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi
              title="Locales activos"
              value={String(data.locales_activos)}
              detail={`${data.locales_suspendidos} suspendido(s) · ${data.locales_archivados} archivado(s)`}
              icon={<Building2 className="size-4" aria-hidden="true" />}
            />
            <Kpi
              title="Usuarios activos"
              value={String(data.usuarios_activos)}
              detail="Perfiles habilitados"
              icon={<Users className="size-4" aria-hidden="true" />}
            />
            <Kpi
              title="Ventas del mes"
              value={formatCOP(data.ventas_mes_total)}
              detail={`${data.ventas_mes_count} venta(s) en toda la plataforma`}
              icon={<ShoppingCart className="size-4" aria-hidden="true" />}
            />
            <Kpi
              title="Compras del mes"
              value={formatCOP(data.compras_mes_total)}
              detail={`${data.compras_mes_count} compra(s) confirmada(s)`}
              icon={<CircleDollarSign className="size-4" aria-hidden="true" />}
            />
            <Kpi
              title="Empeños activos"
              value={String(data.empenos_activos)}
              detail="Capital en garantía"
              icon={<Wallet className="size-4" aria-hidden="true" />}
            />
            <Kpi
              title="Financiamientos activos"
              value={String(data.financiamientos_activos)}
              detail={`${data.ahorros_activos} plan(es) de ahorro activo(s)`}
              icon={<CircleDollarSign className="size-4" aria-hidden="true" />}
            />
            <Kpi
              title="Eventos de auditoría"
              value={String(data.auditoria_7d)}
              detail="Últimos 7 días"
              icon={<Activity className="size-4" aria-hidden="true" />}
            />
            <Kpi
              title="Almacenamiento"
              value={formatBytes(data.storage_bytes)}
              detail="Documentos y archivos privados"
              icon={<Database className="size-4" aria-hidden="true" />}
            />
          </div>

          {data.locales_sin_caja > 0 ? (
            <div className="border-warning-border bg-warning-surface text-warning flex gap-3 rounded-xl border p-4 text-sm">
              <ShieldAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <p>
                {data.locales_sin_caja} local(es) activo(s) no tienen una caja
                abierta. Revisa la operación de cada local.
              </p>
            </div>
          ) : null}

          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Locales</CardTitle>
              <CardDescription>
                Operación del mes, usuarios y estado de caja por local.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {data.locales.length === 0 ? (
                <p className="text-text-muted text-sm">No hay locales.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Local</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Usuarios</TableHead>
                      <TableHead className="text-right">Ventas mes</TableHead>
                      <TableHead className="text-right">Compras mes</TableHead>
                      <TableHead className="text-right">Empeños</TableHead>
                      <TableHead className="text-right">Financiamientos</TableHead>
                      <TableHead>Caja</TableHead>
                      <TableHead>Último acceso</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.locales.map((local) => (
                      <TableRow key={local.id}>
                        <TableCell>
                          <p className="font-medium">{local.nombre}</p>
                          <p className="text-text-muted text-xs">
                            {local.ciudad ?? "Sin ciudad"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <EstadoBadge estado={local.estado} />
                        </TableCell>
                        <TableCell className="text-right">
                          {local.usuarios_activos}
                        </TableCell>
                        <TableCell className="money text-right">
                          {formatCOP(local.ventas_mes)}
                        </TableCell>
                        <TableCell className="money text-right">
                          {formatCOP(local.compras_mes)}
                        </TableCell>
                        <TableCell className="text-right">
                          {local.empenos_activos}
                        </TableCell>
                        <TableCell className="text-right">
                          {local.financiamientos_activos}
                        </TableCell>
                        <TableCell>
                          {local.caja_abierta ? "Abierta" : "Sin abrir"}
                        </TableCell>
                        <TableCell className="text-xs">
                          {local.ultimo_acceso
                            ? formatDateTime(local.ultimo_acceso)
                            : "Sin registro"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function Kpi({
  title,
  value,
  detail,
  icon,
}: {
  title: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
}) {
  return (
    <Card className="ring-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm">{title}</CardTitle>
        <span className="text-text-muted">{icon}</span>
      </CardHeader>
      <CardContent>
        <p className="money text-xl font-semibold">{value}</p>
        <p className="text-text-muted mt-1 text-xs">{detail}</p>
      </CardContent>
    </Card>
  );
}
