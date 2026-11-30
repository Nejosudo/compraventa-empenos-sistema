import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoriaForm } from "@/features/inventario/components/categoria-form";
import { CategoriaEditForm } from "@/features/inventario/components/categoria-edit-form";
import { getCategorias } from "@/features/inventario/queries";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Categorías" };

export default async function CategoriasPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    notFound();
  }

  const { categorias, error } = await getCategorias(false);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categorías de artículos"
        description="Clasificación y requisitos de serial, placa, SOAT o traspaso."
      />

      {error ? (
        <p className="text-danger text-sm">{error}</p>
      ) : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Nueva categoría</CardTitle>
        </CardHeader>
        <CardContent>
          <CategoriaForm categorias={categorias} />
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Categorías del local</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {categorias.length === 0 ? (
            <p className="text-text-muted text-sm">Aún no hay categorías.</p>
          ) : (
            categorias.map((categoria) => (
              <div
                key={categoria.id}
                className="border-border flex flex-wrap items-center justify-between gap-2 border-b py-2 text-sm last:border-b-0"
              >
                <CategoriaEditForm categoria={categoria} />
                <span className="text-text-muted text-xs">
                  {categoria.tipo_control}
                  {categoria.requiere_placa ? " · placa" : ""}
                  {categoria.requiere_serial ? " · serial" : ""}
                  {categoria.requiere_traspaso ? " · traspaso" : ""}
                  {!categoria.activo ? " · inactiva" : ""}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
