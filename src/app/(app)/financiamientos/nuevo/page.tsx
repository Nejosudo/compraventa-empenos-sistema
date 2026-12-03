import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FinanciamientoForm } from "@/features/financiamientos/components/financiamiento-forms";
import { getPlanesFinanciamientoActivos } from "@/features/financiamientos/queries";
import {
  getClientesVenta,
  getArticulosVendibles,
} from "@/features/ventas/queries";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nuevo financiamiento" };

export default async function NuevoFinanciamientoPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const [clientes, articulos, planes] = await Promise.all([
    getClientesVenta(),
    getArticulosVendibles(),
    getPlanesFinanciamientoActivos(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nuevo financiamiento"
        description="Registra la venta a crédito, la cuota inicial y la tabla de cuotas."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/financiamientos">Volver</Link>
          </Button>
        }
      />

      {clientes.length === 0 ? (
        <div className="border-warning-border bg-warning-surface text-warning rounded-xl border p-4 text-sm">
          No hay clientes registrados.{" "}
          <Link href="/clientes/nuevo" className="underline">
            Crea el cliente primero
          </Link>
          .
        </div>
      ) : null}

      {articulos.length === 0 ? (
        <div className="border-warning-border bg-warning-surface text-warning rounded-xl border p-4 text-sm">
          No hay artículos disponibles.{" "}
          <Link href="/compras/nuevo" className="underline">
            Registra una compra
          </Link>
          .
        </div>
      ) : null}

      {planes.length === 0 ? (
        <div className="border-warning-border bg-warning-surface text-warning rounded-xl border p-4 text-sm">
          No hay planes activos.{" "}
          <Link href="/financiamientos/planes" className="underline">
            Crea un plan de financiamiento
          </Link>
          .
        </div>
      ) : null}

      <Card className="ring-border">
        <CardContent>
          <FinanciamientoForm
            clientes={clientes}
            articulos={articulos}
            planes={planes}
          />
        </CardContent>
      </Card>
    </div>
  );
}
