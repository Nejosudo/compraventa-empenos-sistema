import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SimuladorFinanciamientoForm } from "@/features/financiamientos/components/financiamiento-forms";
import { getPlanesFinanciamientoActivos } from "@/features/financiamientos/queries";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Simulador de financiamiento" };

export default async function SimuladorFinanciamientoPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const planes = await getPlanesFinanciamientoActivos();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Simulador de financiamiento"
        description="Calcula cuota, intereses y tabla sin mover caja ni crear contratos."
        actions={
          <div className="flex gap-2">
            <Button asChild variant="outline" className="h-10">
              <Link href="/financiamientos">Volver</Link>
            </Button>
            <Button asChild className="h-10">
              <Link href="/financiamientos/nuevo">Registrar</Link>
            </Button>
          </div>
        }
      />

      {planes.length === 0 ? (
        <div className="border-warning-border bg-warning-surface text-warning rounded-xl border p-4 text-sm">
          No hay planes activos.{" "}
          <Link href="/financiamientos/planes" className="underline">
            Crea un plan de financiamiento
          </Link>
          .
        </div>
      ) : (
        <Card className="ring-border">
          <CardContent>
            <SimuladorFinanciamientoForm planes={planes} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
