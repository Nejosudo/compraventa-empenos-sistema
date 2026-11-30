import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArticuloEditForm,
  VehiculoEditForm,
} from "@/features/inventario/components/articulo-edit-form";
import { getArticuloDetalle } from "@/features/inventario/queries";
import { requireInventarioAccess } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar artículo" };

export default async function EditarArticuloPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireInventarioAccess();
  const { id } = await params;
  const { articulo, categoria, vehiculo } = await getArticuloDetalle(id);

  if (!articulo) {
    notFound();
  }

  const esAdmin = ctx.app.rol === "administrador";
  const mostrarVehiculo =
    Boolean(vehiculo) || categoria?.tipo_control === "vehiculo";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Editar artículo"
        description={`Código ${articulo.codigo_interno} · ${articulo.descripcion}`}
      />

      <Card className="ring-border">
        <CardContent>
          <ArticuloEditForm articulo={articulo} esAdmin={esAdmin} />
        </CardContent>
      </Card>

      {mostrarVehiculo ? (
        <Card className="ring-border">
          <CardContent>
            <VehiculoEditForm
              articuloId={articulo.id}
              vehiculo={vehiculo}
              placaArticulo={articulo.placa}
            />
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
