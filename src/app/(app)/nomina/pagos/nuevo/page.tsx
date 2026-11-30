import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PagoNominaForm } from "@/features/nomina/components/nomina-forms";
import { getTrabajadores } from "@/features/nomina/queries";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nuevo pago de nómina" };

export default async function NuevoPagoNominaPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    notFound();
  }

  const { trabajadores } = await getTrabajadores();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nuevo pago de nómina"
        description="El pago requiere caja abierta y genera un egreso."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/nomina">Volver</Link>
          </Button>
        }
      />

      {trabajadores.filter((trabajador) => trabajador.activo).length === 0 ? (
        <div className="border-warning-border bg-warning-surface rounded-xl border p-4 text-sm text-warning">
          No hay trabajadores activos.{" "}
          <Link href="/nomina/trabajadores" className="underline">
            Crea uno primero
          </Link>
          .
        </div>
      ) : null}

      <Card className="ring-border">
        <CardContent>
          <PagoNominaForm trabajadores={trabajadores} />
        </CardContent>
      </Card>
    </div>
  );
}
