import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { VentaForm } from "@/features/ventas/components/venta-form";
import {
  getArticulosVendibles,
  getClientesVenta,
} from "@/features/ventas/queries";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nueva venta" };

export default async function NuevaVentaPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const [clientes, articulos] = await Promise.all([
    getClientesVenta(),
    getArticulosVendibles(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nueva venta"
        description="Venta de contado con pagos, factura interna y entrega posterior."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/ventas">Volver</Link>
          </Button>
        }
      />

      {clientes.length === 0 ? (
        <div className="border-warning-border bg-warning-surface rounded-xl border p-4 text-sm text-warning">
          No hay clientes registrados.{" "}
          <Link href="/clientes/nuevo" className="underline">
            Crea el comprador primero
          </Link>
          .
        </div>
      ) : null}

      {articulos.length === 0 ? (
        <div className="border-warning-border bg-warning-surface rounded-xl border p-4 text-sm text-warning">
          No hay artículos vendibles. Registra una compra o libera un artículo.
        </div>
      ) : null}

      <Card className="ring-border">
        <CardContent>
          <VentaForm
            clientes={clientes}
            articulos={articulos}
            esAdmin={ctx.app.rol === "administrador"}
          />
        </CardContent>
      </Card>
    </div>
  );
}
