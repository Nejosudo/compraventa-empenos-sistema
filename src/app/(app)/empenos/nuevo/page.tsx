import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmpenoForm } from "@/features/empenos/components/empeno-forms";
import { getPlanesActivos } from "@/features/empenos/queries";
import { getCategorias } from "@/features/inventario/queries";
import { getClientesVenta } from "@/features/ventas/queries";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nuevo empeño" };

export default async function NuevoEmpenoPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const [clientes, planes, { categorias }] = await Promise.all([
    getClientesVenta(),
    getPlanesActivos(),
    getCategorias(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nuevo empeño"
        description="Registra la garantía, el monto y el plan. El desembolso sale de caja."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/empenos">Volver</Link>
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

      {planes.length === 0 ? (
        <div className="border-warning-border bg-warning-surface rounded-xl border p-4 text-sm text-warning">
          No hay planes activos.{" "}
          <Link href="/empenos/planes" className="underline">
            Crea un plan de empeño
          </Link>
          .
        </div>
      ) : null}

      {categorias.length === 0 ? (
        <div className="border-warning-border bg-warning-surface rounded-xl border p-4 text-sm text-warning">
          No hay categorías de artículos.{" "}
          <Link href="/inventario/categorias" className="underline">
            Crea una categoría
          </Link>
          .
        </div>
      ) : null}

      <Card className="ring-border">
        <CardContent>
          <EmpenoForm
            clientes={clientes}
            planes={planes}
            categorias={categorias}
            esAdmin={ctx.app.rol === "administrador"}
          />
        </CardContent>
      </Card>
    </div>
  );
}
