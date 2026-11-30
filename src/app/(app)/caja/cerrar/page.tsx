import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CerrarCajaForm } from "@/features/caja/components/caja-forms";
import { getCajaActual } from "@/features/caja/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cerrar caja" };

export default async function CerrarCajaPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const caja = await getCajaActual();

  if (!caja.abierta) {
    redirect("/caja");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cerrar caja"
        description="Cuenta el efectivo y registra la diferencia si existe."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/caja">Volver</Link>
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="ring-border">
          <CardContent>
            <p className="text-text-muted text-xs">Apertura</p>
            <p className="money mt-1 text-lg font-semibold">
              {formatCOP(caja.saldo_apertura ?? 0)}
            </p>
          </CardContent>
        </Card>
        <Card className="ring-border">
          <CardContent>
            <p className="text-text-muted text-xs">Esperado</p>
            <p className="money mt-1 text-lg font-semibold">
              {formatCOP(caja.saldo_esperado ?? 0)}
            </p>
          </CardContent>
        </Card>
        <Card className="ring-border">
          <CardContent>
            <p className="text-text-muted text-xs">Otros métodos</p>
            <p className="money mt-1 text-lg font-semibold">
              {formatCOP(
                (caja.ingresos_otros ?? 0) - (caja.egresos_otros ?? 0),
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="ring-border">
        <CardContent>
          <CerrarCajaForm caja={caja} />
        </CardContent>
      </Card>
    </div>
  );
}
