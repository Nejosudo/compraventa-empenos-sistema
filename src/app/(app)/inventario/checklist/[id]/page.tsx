import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  CerrarChecklistForm,
  ConteoForm,
  ResolverForm,
} from "@/features/inventario/components/checklist-forms";
import { getChecklistDetalle } from "@/features/inventario/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatDateTime } from "@/lib/dates";

export const dynamic = "force-dynamic";
export const metadata = { title: "Checklist" };

export default async function ChecklistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { checklist, items, resoluciones, articulos } =
    await getChecklistDetalle(id);

  if (!checklist) {
    notFound();
  }

  const esAdmin = ctx.app.rol === "administrador";
  const articulosMap = Object.fromEntries(
    articulos.map((articulo) => [articulo.id, articulo]),
  );
  const resolucionesSet = new Set(
    resoluciones.map((resolucion) => resolucion.checklist_item_id),
  );
  const abierto = checklist.estado === "abierto" || checklist.estado === "en_conteo";

  return (
    <div className="space-y-6">
      <PageHeader
        title={checklist.nombre}
        description={`${checklist.estado} · ${checklist.total_contado}/${checklist.total_esperado} contados`}
        actions={
          <div className="flex gap-2">
            <Button asChild variant="outline" className="h-10">
              <Link href="/inventario/checklist">Volver</Link>
            </Button>
            {esAdmin ? (
              <Button asChild className="h-10">
                <Link href={`/inventario/checklist/${checklist.id}/acta`}>
                  Acta
                </Link>
              </Button>
            ) : null}
          </div>
        }
      />

      <div className="flex flex-wrap gap-3 text-sm">
        <span className="border-border bg-surface-2 rounded-full border px-2 py-0.5 text-xs">
          Esperado: {checklist.total_esperado}
        </span>
        <span className="border-info-border bg-info-surface text-info rounded-full border px-2 py-0.5 text-xs">
          Contado: {checklist.total_contado}
        </span>
        <span className="border-warning-border bg-warning-surface text-warning rounded-full border px-2 py-0.5 text-xs">
          Diferencias: {checklist.diferencias}
        </span>
        <span className="text-text-muted text-xs">
          Inicio: {formatDateTime(checklist.fecha_inicio)}
        </span>
      </div>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Artículos</CardTitle>
          <CardDescription>
            Marca el resultado del conteo. El colaborador puede contar; solo el
            administrador cierra y resuelve.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-text-muted text-sm">
              Este checklist no tiene artículos.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-border text-text-muted border-b text-left text-xs">
                    <th className="pr-3 pb-2 font-medium">Artículo</th>
                    <th className="pr-3 pb-2 font-medium">Conteo</th>
                    <th className="pb-2 text-right font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const articulo = articulosMap[item.articulo_id];
                    return (
                      <ConteoForm
                        key={item.id}
                        checklistId={checklist.id}
                        articuloId={item.articulo_id}
                        codigo={articulo?.codigo_interno ?? "—"}
                        descripcion={articulo?.descripcion ?? "Artículo"}
                        estadoActual={item.estado}
                        editable={abierto}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {esAdmin && abierto ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Cerrar checklist</CardTitle>
            <CardDescription>
              Debes resolver todas las diferencias antes de cerrar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CerrarChecklistForm checklistId={checklist.id} />
          </CardContent>
        </Card>
      ) : null}

      {esAdmin && resoluciones.length > 0 ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Resoluciones</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-xs">
            {resoluciones.map((resolucion) => (
              <p key={resolucion.id}>
                {resolucion.accion} · {resolucion.motivo} ·{" "}
                {formatDateTime(resolucion.created_at)}
              </p>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {esAdmin && abierto ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Resolver diferencias</CardTitle>
            <CardDescription>
              Solo aplica a ítems con faltante, otra ubicación o daño.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {items
              .filter(
                (item) =>
                  item.estado !== "ok" &&
                  item.estado !== "pendiente" &&
                  !resolucionesSet.has(item.id),
              )
              .map((item) => {
                const articulo = articulosMap[item.articulo_id];
                return (
                  <div key={item.id} className="space-y-1">
                    <p className="text-xs font-medium">
                      {articulo?.codigo_interno ?? "—"} · {item.estado}
                    </p>
                    <ResolverForm itemId={item.id} checklistId={checklist.id} />
                  </div>
                );
              })}
            {items.every(
              (item) =>
                item.estado === "ok" ||
                item.estado === "pendiente" ||
                resolucionesSet.has(item.id),
            ) ? (
              <p className="text-text-muted text-sm">Sin diferencias pendientes.</p>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
