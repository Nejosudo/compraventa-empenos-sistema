import Link from "next/link";
import {
  AlertTriangle,
  Banknote,
  Boxes,
  CalendarClock,
  CircleDollarSign,
  ClipboardCheck,
  Landmark,
  PiggyBank,
  ShoppingCart,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/feedback/states";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getFoundationStatus } from "@/features/foundation/queries";
import { getDashboard } from "@/features/reportes/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, todayBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Panel" };

export default async function DashboardPage() {
  const ctx = await requireProfile();
  const status = await getFoundationStatus();
  const esAdmin = ctx.app.rol === "administrador";
  const esOperador = esAdmin || ctx.app.rol === "colaborador";
  const { data, error } = esOperador
    ? await getDashboard()
    : { data: null, error: null };
  const today = formatBusinessDate(todayBusinessDate());

  if (!esOperador) {
    const esSuperadmin = ctx.app.rol === "superadmin";

    return (
      <div className="space-y-6">
        <PageHeader
          title="Panel"
          description={`Hoy es ${today} (America/Bogota). Acceso de consulta y administración.`}
        />

        {!status.schemaReady ? (
          <div className="border-warning-border bg-warning-surface text-warning flex gap-3 rounded-xl border p-4">
            <AlertTriangle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <div className="space-y-1 text-sm">
              <p className="font-medium">
                El esquema base aún no está aplicado
              </p>
              <Link
                href="/configuracion/estado"
                className="font-medium underline underline-offset-4"
              >
                Revisar estado del sistema
              </Link>
            </div>
          </div>
        ) : null}

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>
              {esSuperadmin ? "Administración de plataforma" : "Auditoría"}
            </CardTitle>
            <CardDescription>
              {esSuperadmin
                ? "Gestiona locales, usuarios y revisa la actividad global."
                : "Consulta la trazabilidad de las operaciones del local."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {esSuperadmin ? (
              <>
                <Button asChild variant="outline">
                  <Link href="/superadmin">Panel global</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/superadmin/locales">Locales</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/usuarios">Usuarios</Link>
                </Button>
              </>
            ) : null}
            <Button asChild variant="outline">
              <Link href="/auditoria">Auditoría</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/perfil">Mi perfil</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Panel"
        description={`Hoy es ${today} (America/Bogota). Resumen operativo del local.`}
        actions={
          esAdmin ? (
            <Button asChild variant="outline" className="h-10">
              <Link href="/reportes">Ver reportes</Link>
            </Button>
          ) : null
        }
      />

      {!status.schemaReady ? (
        <div className="border-warning-border bg-warning-surface text-warning flex gap-3 rounded-xl border p-4">
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm">
            <p className="font-medium">El esquema base aún no está aplicado</p>
            <p className="text-warning/90">
              Revisa el{" "}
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

      {error || !data ? (
        <ErrorState
          title="No pudimos cargar el panel"
          description={error ?? "Intenta de nuevo."}
        />
      ) : (
        <>
          {data.caja_sin_cerrar ? (
            <div className="border-warning-border bg-warning-surface text-warning rounded-xl border p-4 text-sm">
              La caja del turno sigue abierta.{" "}
              <Link href="/caja/cerrar" className="font-medium underline">
                Revisar cierre
              </Link>
              .
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              title="Caja"
              value={
                data.caja_abierta ? formatCOP(data.caja_saldo) : "Caja cerrada"
              }
              description={
                data.caja_abierta
                  ? "Saldo esperado del turno"
                  : "Abre caja para operar"
              }
              href="/caja"
              icon={<Wallet className="size-4" aria-hidden="true" />}
            />
            <KpiCard
              title="Ventas de hoy"
              value={formatCOP(data.ventas_hoy)}
              description={`${data.ventas_hoy_count} venta(s)`}
              href="/ventas"
              icon={<ShoppingCart className="size-4" aria-hidden="true" />}
            />
            {esAdmin ? (
              <KpiCard
                title="Ventas del mes"
                value={formatCOP(data.ventas_mes ?? 0)}
                description={
                  <Variacion valor={data.variacion_ventas_pct} />
                }
                href="/reportes"
                icon={<ShoppingCart className="size-4" aria-hidden="true" />}
              />
            ) : null}
            <KpiCard
              title="Ventas sin entregar"
              value={String(data.ventas_sin_entrega)}
              description="Artículos pendientes de acta"
              href="/ventas"
              icon={<ClipboardCheck className="size-4" aria-hidden="true" />}
            />
            <KpiCard
              title="Pagos por verificar"
              value={String(data.pagos_pendientes)}
              description="Transferencias u otros métodos"
              href="/caja"
              icon={<CircleDollarSign className="size-4" aria-hidden="true" />}
            />
            {esAdmin ? (
              <>
                <KpiCard
                  title="Utilidad del mes"
                  value={formatCOP(data.utilidad_mes ?? 0)}
                  description={
                    <Variacion valor={data.variacion_utilidad_pct} />
                  }
                  href="/reportes"
                  icon={
                    <CircleDollarSign className="size-4" aria-hidden="true" />
                  }
                />
                <KpiCard
                  title="Inventario disponible"
                  value={formatCOP(data.inventario_precio ?? 0)}
                  description={`Costo ${formatCOP(data.inventario_costo ?? 0)}`}
                  href="/inventario"
                  icon={<Boxes className="size-4" aria-hidden="true" />}
                />
                <KpiCard
                  title="Cartera por recuperar"
                  value={formatCOP(data.cartera_por_recuperar ?? 0)}
                  description={`${data.cuotas_vencidas ?? 0} cuota(s) vencida(s) · ${data.clientes_en_mora ?? 0} cliente(s) en mora`}
                  href="/reportes?vista=cartera"
                  icon={<Banknote className="size-4" aria-hidden="true" />}
                />
              </>
            ) : null}
            <KpiCard
              title="Reservas activas"
              value={String(data.reservas_activas)}
              description={`${data.reservas_vencidas} vencida(s)`}
              href="/reservas"
              icon={<CalendarClock className="size-4" aria-hidden="true" />}
            />
            <KpiCard
              title="Empeños por vencer"
              value={String(data.empenos_proximos)}
              description={`${data.empenos_vencidos} vencido(s) · ${data.empenos_recuperacion} en recuperación`}
              href="/empenos"
              icon={<Landmark className="size-4" aria-hidden="true" />}
            />
            <KpiCard
              title="Financiamientos activos"
              value={String(data.financiamientos_activos ?? 0)}
              description={`${data.financiamientos_vencidos ?? 0} en mora`}
              href="/financiamientos"
              icon={<Banknote className="size-4" aria-hidden="true" />}
            />
            <KpiCard
              title="Ahorro programado"
              value={formatCOP(data.ahorro_saldo ?? 0)}
              description={`${data.ahorros_activos ?? 0} plan(es) activo(s)`}
              href="/ahorros"
              icon={<PiggyBank className="size-4" aria-hidden="true" />}
            />
          </div>

          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Accesos rápidos</CardTitle>
              <CardDescription>
                Continúa la operación desde el módulo correspondiente.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link href="/clientes">Clientes</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/inventario">Inventario</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/reservas">Reservas</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/compras">Compras</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/ventas">Ventas</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/financiamientos">Financiamientos</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/ahorros">Ahorros</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/caja">Caja</Link>
              </Button>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function Variacion({ valor }: { valor: number | null | undefined }) {
  if (valor === null || valor === undefined) {
    return <span>Sin mes anterior para comparar</span>;
  }

  const positivo = valor >= 0;

  return (
    <span className={positivo ? "text-success" : "text-danger"}>
      {positivo ? "▲" : "▼"} {Math.abs(valor).toFixed(1)}% vs mes anterior
    </span>
  );
}

function KpiCard({
  title,
  value,
  description,
  href,
  icon,
}: {
  title: string;
  value: string;
  description: React.ReactNode;
  href: string;
  icon: React.ReactNode;
}) {
  return (
    <Link href={href} className="block">
      <Card className="ring-border hover:border-primary-300 h-full transition-colors">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm">{title}</CardTitle>
          <span className="text-text-muted">{icon}</span>
        </CardHeader>
        <CardContent>
          <p className="money text-xl font-semibold">{value}</p>
          <p className="text-text-muted mt-1 text-xs">{description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
