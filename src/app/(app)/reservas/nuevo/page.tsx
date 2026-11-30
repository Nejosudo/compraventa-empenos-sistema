import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ReservaForm } from "@/features/reservas/components/reserva-forms";
import { getArticulosReservables } from "@/features/reservas/queries";
import { getClientesVenta } from "@/features/ventas/queries";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nueva reserva" };

export default async function NuevaReservaPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const [clientes, articulos] = await Promise.all([
    getClientesVenta(),
    getArticulosReservables(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nueva reserva"
        description="El abono se registra en caja y el artículo queda bloqueado."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/reservas">Volver</Link>
          </Button>
        }
      />

      {clientes.length === 0 ? (
        <div className="border-warning-border bg-warning-surface rounded-xl border p-4 text-sm text-warning">
          No hay clientes registrados.{" "}
          <Link href="/clientes/nuevo" className="underline">
            Crea el cliente primero
          </Link>
          .
        </div>
      ) : null}

      {articulos.length === 0 ? (
        <div className="border-warning-border bg-warning-surface rounded-xl border p-4 text-sm text-warning">
          No hay artículos disponibles para reservar.
        </div>
      ) : null}

      <Card className="ring-border">
        <CardContent>
          <ReservaForm clientes={clientes} articulos={articulos} />
        </CardContent>
      </Card>
    </div>
  );
}
