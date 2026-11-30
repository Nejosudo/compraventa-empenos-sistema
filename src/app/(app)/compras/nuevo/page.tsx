import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CompraForm } from "@/features/compras/components/compra-form";
import {
  getArticulosComprables,
  getClientesOpciones,
} from "@/features/compras/queries";
import { getCategorias } from "@/features/inventario/queries";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nueva compra" };

export default async function NuevaCompraPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const [clientes, { categorias }, articulos] = await Promise.all([
    getClientesOpciones(),
    getCategorias(),
    getArticulosComprables(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nueva compra"
        description="Registra al vendedor, el artículo y el pago. Todo se confirma en una sola operación."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/compras">Volver</Link>
          </Button>
        }
      />

      {clientes.length === 0 ? (
        <div className="border-warning-border bg-warning-surface rounded-xl border p-4 text-sm text-warning">
          No hay clientes registrados.{" "}
          <Link href="/clientes/nuevo" className="underline">
            Crea el vendedor primero
          </Link>
          .
        </div>
      ) : null}

      {categorias.length === 0 ? (
        <div className="border-warning-border bg-warning-surface rounded-xl border p-4 text-sm text-warning">
          No hay categorías.{" "}
          <Link href="/inventario/categorias" className="underline">
            Crea una categoría
          </Link>{" "}
          antes de comprar.
        </div>
      ) : null}

      <Card className="ring-border">
        <CardContent>
          <CompraForm
            clientes={clientes}
            categorias={categorias}
            articulos={articulos}
          />
        </CardContent>
      </Card>
    </div>
  );
}
