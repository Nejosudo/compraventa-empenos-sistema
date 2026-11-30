import Link from "next/link";
import { notFound } from "next/navigation";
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
  AnularGastoForm,
  GastoForm,
} from "@/features/caja/components/caja-forms";
import {
  getCajaActual,
  getGastos,
  getTiposGasto,
} from "@/features/caja/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Gastos de caja" };

export default async function GastosPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const esAdmin = ctx.app.rol === "administrador";
  const [caja, tipos, { gastos, error }] = await Promise.all([
    getCajaActual(),
    getTiposGasto(),
    getGastos(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gastos de caja"
        description="Gastos operativos con su egreso correspondiente."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/caja">Volver</Link>
          </Button>
        }
      />

      {!caja.abierta ? (
        <div className="border-warning-border bg-warning-surface rounded-xl border p-4 text-sm text-warning">
          No hay caja abierta. Abre la caja para registrar gastos.
        </div>
      ) : (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Registrar gasto</CardTitle>
            <CardDescription>
              Se paga en el momento y genera el egreso de caja.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <GastoForm tipos={tipos} />
          </CardContent>
        </Card>
      )}

      {error ? <p className="text-danger text-sm">{error}</p> : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Gastos recientes</CardTitle>
        </CardHeader>
        <CardContent>
          {gastos.length === 0 ? (
            <p className="text-text-muted text-sm">Sin gastos registrados.</p>
          ) : (
            <div className="space-y-2">
              {gastos.map((gasto) => (
                <div
                  key={gasto.id}
                  className={`border-border border-b py-2 last:border-b-0 ${gasto.anulado ? "opacity-60" : ""}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">
                        {gasto.descripcion}
                      </p>
                      <p className="text-text-muted text-xs">
                        {formatBusinessDate(gasto.fecha_efectiva)} ·{" "}
                        {gasto.metodo_pago} ·{" "}
                        {gasto.tipos_gasto?.nombre ?? "Sin tipo"}
                        {gasto.anulado ? " · Anulado" : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="money text-sm">
                        {formatCOP(gasto.monto)}
                      </span>
                      {esAdmin && !gasto.anulado ? (
                        <AnularGastoForm gastoId={gasto.id} />
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
