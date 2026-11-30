import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { ArticuloForm } from "@/features/inventario/components/articulo-form";
import { getCategorias } from "@/features/inventario/queries";
import { requireInventarioAccess } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nuevo artículo" };

export default async function NuevoArticuloPage() {
  await requireInventarioAccess();
  const { categorias } = await getCategorias();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nuevo artículo"
        description="Registra una unidad física con su código interno y movimiento de entrada."
      />
      <Card className="ring-border">
        <CardContent>
          <ArticuloForm categorias={categorias} />
        </CardContent>
      </Card>
    </div>
  );
}
