import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PlanAhorroForm } from "@/features/ahorros/components/ahorro-forms";
import {
  getArticulosVendibles,
  getClientesVenta,
} from "@/features/ventas/queries";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nuevo plan de ahorro" };

export default async function NuevoAhorroPage() {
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
        title="Nuevo plan de ahorro"
        description="Meta, cuota, frecuencia, calendario y contrato del ahorro programado."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/ahorros">Volver</Link>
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

      <Card className="ring-border">
        <CardContent>
          <PlanAhorroForm clientes={clientes} articulos={articulos} />
        </CardContent>
      </Card>
    </div>
  );
}
