import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChecklistForm } from "@/features/inventario/components/checklist-forms";
import { getCategorias, getChecklists } from "@/features/inventario/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatDateTime } from "@/lib/dates";

export const dynamic = "force-dynamic";
export const metadata = { title: "Checklists de inventario" };

export default async function ChecklistsPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const [{ rows }, { categorias }] = await Promise.all([
    getChecklists(),
    getCategorias(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Checklists de inventario"
        description="Conteos físicos por alcance, con diferencias y cierre."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/inventario">Volver al inventario</Link>
          </Button>
        }
      />

      {ctx.app.rol === "administrador" ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Abrir checklist</CardTitle>
          </CardHeader>
          <CardContent>
            <ChecklistForm categorias={categorias} />
          </CardContent>
        </Card>
      ) : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Historial</CardTitle>
        </CardHeader>
        <CardContent>
          {rows.length === 0 ? (
            <p className="text-text-muted text-sm">Aún no hay checklists.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-border text-text-muted border-b text-left text-xs">
                    <th className="pr-3 pb-2 font-medium">Nombre</th>
                    <th className="pr-3 pb-2 font-medium">Estado</th>
                    <th className="pr-3 pb-2 font-medium">Esperado</th>
                    <th className="pr-3 pb-2 font-medium">Contado</th>
                    <th className="pr-3 pb-2 font-medium">Diferencias</th>
                    <th className="pr-3 pb-2 font-medium">Inicio</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((checklist) => (
                    <tr key={checklist.id} className="border-border border-b">
                      <td className="py-2 pr-3 font-medium">{checklist.nombre}</td>
                      <td className="py-2 pr-3">{checklist.estado}</td>
                      <td className="py-2 pr-3">{checklist.total_esperado}</td>
                      <td className="py-2 pr-3">{checklist.total_contado}</td>
                      <td className="py-2 pr-3">{checklist.diferencias}</td>
                      <td className="text-text-secondary py-2 pr-3 text-xs">
                        {formatDateTime(checklist.fecha_inicio)}
                      </td>
                      <td className="py-2 text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/inventario/checklist/${checklist.id}`}>
                            Abrir
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
