import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PlanFinanciamientoEditForm,
  PlanFinanciamientoForm,
} from "@/features/financiamientos/components/financiamiento-forms";
import { getPlanesFinanciamiento } from "@/features/financiamientos/queries";
import { requireProfile } from "@/lib/auth/guards";
import { FRECUENCIA_LABELS } from "@/lib/financiamientos/estados";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Planes de financiamiento" };

export default async function PlanesFinanciamientoPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    notFound();
  }

  const { planes, error } = await getPlanesFinanciamiento();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Planes de financiamiento"
        description="Cada cambio genera una versión nueva; los contratos conservan su snapshot."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/financiamientos">Volver</Link>
          </Button>
        }
      />

      {error ? <p className="text-danger text-sm">{error}</p> : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Nuevo plan</CardTitle>
        </CardHeader>
        <CardContent>
          <PlanFinanciamientoForm />
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Planes del local</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {planes.length === 0 ? (
            <p className="text-text-muted text-sm">Aún no hay planes.</p>
          ) : (
            planes.map((plan) => (
              <div
                key={plan.id}
                className="border-border space-y-2 border-b py-3 last:border-b-0"
              >
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-medium">{plan.nombre}</span>
                  <span className="text-text-muted text-xs">
                    v{plan.version}
                  </span>
                  <span
                    className={
                      plan.activo
                        ? "text-success text-xs"
                        : "text-text-muted text-xs"
                    }
                  >
                    {plan.activo ? "Activo" : "Inactivo"}
                  </span>
                  <span className="text-text-muted text-xs">
                    {plan.tasa_ea}% EA · {FRECUENCIA_LABELS[plan.frecuencia]} ·{" "}
                    {plan.plazo_min} a {plan.plazo_max} cuotas · inicial mínima{" "}
                    {plan.cuota_inicial_minima_pct}% o{" "}
                    {formatCOP(plan.cuota_inicial_minima_valor)} · mora{" "}
                    {plan.mora_mensual}% · penalidad {plan.penalidad_pct}%
                  </span>
                </div>
                {plan.activo ? (
                  <PlanFinanciamientoEditForm plan={plan} />
                ) : null}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
