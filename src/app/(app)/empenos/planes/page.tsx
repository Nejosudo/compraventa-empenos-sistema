import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PlanEmpenoEditForm,
  PlanEmpenoForm,
} from "@/features/empenos/components/empeno-forms";
import { getPlanesEmpeno } from "@/features/empenos/queries";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Planes de empeño" };

export default async function PlanesEmpenoPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    notFound();
  }

  const { planes, error } = await getPlanesEmpeno();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Planes de empeño"
        description="Cada cambio genera una versión nueva; los contratos conservan su snapshot."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/empenos">Volver</Link>
          </Button>
        }
      />

      {error ? <p className="text-danger text-sm">{error}</p> : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Nuevo plan</CardTitle>
        </CardHeader>
        <CardContent>
          <PlanEmpenoForm />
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
                  <span className="text-text-muted text-xs">v{plan.version}</span>
                  <span
                    className={
                      plan.activo ? "text-success text-xs" : "text-text-muted text-xs"
                    }
                  >
                    {plan.activo ? "Activo" : "Inactivo"}
                  </span>
                  <span className="text-text-muted text-xs">
                    {plan.tasa_interes_mensual}% mensual · {plan.plazo_default_dias} días · {plan.porcentaje_max_avaluo}% recomendado
                  </span>
                </div>
                {plan.activo ? <PlanEmpenoEditForm plan={plan} /> : null}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
