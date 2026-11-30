import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BotonImprimir } from "@/features/inventario/components/boton-imprimir";
import { getChecklistDetalle } from "@/features/inventario/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatDateTime } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Acta de conteo" };

export default async function ActaChecklistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    notFound();
  }

  const { id } = await params;
  const { checklist, items, resoluciones, articulos } =
    await getChecklistDetalle(id);

  if (!checklist) {
    notFound();
  }

  const supabase = await createClient();
  const { data: local } = await supabase
    .from("locales")
    .select("nombre, nit")
    .eq("id", checklist.local_id)
    .maybeSingle();

  const articulosMap = Object.fromEntries(
    articulos.map((articulo) => [articulo.id, articulo]),
  );
  const resolucionesMap = new Map(
    resoluciones.map((resolucion) => [
      resolucion.checklist_item_id,
      resolucion,
    ]),
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6 print:max-w-none">
      <PageHeader
        title="Acta de conteo de inventario"
        description={`${checklist.nombre} · ${checklist.estado}`}
        actions={
          <div className="flex gap-2 print:hidden">
            <Button asChild variant="outline" className="h-10">
              <Link href={`/inventario/checklist/${checklist.id}`}>Volver</Link>
            </Button>
            <BotonImprimir />
          </div>
        }
      />

      <section className="space-y-3 text-sm">
        <p>
          <span className="text-text-muted">Local: </span>
          {local?.nombre ?? "—"}
          {local?.nit ? ` · NIT ${local.nit}` : ""}
        </p>
        <p>
          <span className="text-text-muted">Checklist: </span>
          {checklist.nombre}
        </p>
        <p>
          <span className="text-text-muted">Inicio: </span>
          {formatDateTime(checklist.fecha_inicio)}
          {checklist.fecha_cierre
            ? ` · Cierre: ${formatDateTime(checklist.fecha_cierre)}`
            : ""}
        </p>
        <p>
          <span className="text-text-muted">Totales: </span>
          Esperado {checklist.total_esperado} · Contado{" "}
          {checklist.total_contado} · Diferencias {checklist.diferencias}
        </p>
        {checklist.observaciones ? (
          <p>
            <span className="text-text-muted">Observaciones: </span>
            {checklist.observaciones}
          </p>
        ) : null}
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold">Detalle del conteo</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-border text-text-muted border-b text-left">
                <th className="py-2 pr-2 font-medium">Código</th>
                <th className="py-2 pr-2 font-medium">Artículo</th>
                <th className="py-2 pr-2 font-medium">Resultado</th>
                <th className="py-2 pr-2 font-medium">Observación</th>
                <th className="py-2 font-medium">Resolución</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const articulo = articulosMap[item.articulo_id];
                const resolucion = resolucionesMap.get(item.id);

                return (
                  <tr key={item.id} className="border-border border-b">
                    <td className="py-2 pr-2 font-mono">
                      {articulo?.codigo_interno ?? "—"}
                    </td>
                    <td className="py-2 pr-2">
                      {articulo?.descripcion ?? "Artículo"}
                    </td>
                    <td className="py-2 pr-2">{item.estado}</td>
                    <td className="py-2 pr-2">{item.observacion ?? "—"}</td>
                    <td className="py-2">
                      {resolucion
                        ? `${resolucion.accion}: ${resolucion.motivo}`
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-8 pt-12 text-xs sm:grid-cols-2">
        <div className="border-border border-t pt-2">
          Responsable del conteo
        </div>
        <div className="border-border border-t pt-2">
          Administrador que cierra
        </div>
      </section>
    </div>
  );
}
