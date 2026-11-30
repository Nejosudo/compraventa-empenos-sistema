import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BotonImprimir } from "@/features/inventario/components/boton-imprimir";
import { getVentaDetalle } from "@/features/ventas/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatDateTime } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Acta de entrega" };

export default async function ActaEntregaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { venta, cliente, articulo, entrega } = await getVentaDetalle(id);

  if (!venta || !entrega) {
    notFound();
  }

  const supabase = await createClient();
  const { data: local } = await supabase
    .from("locales")
    .select("nombre, nit")
    .eq("id", venta.local_id)
    .maybeSingle();

  const nombreCliente = cliente
    ? (cliente.razon_social ??
      [cliente.nombres, cliente.apellidos].filter(Boolean).join(" "))
    : "—";

  return (
    <div className="mx-auto max-w-3xl space-y-6 print:max-w-none">
      <PageHeader
        title="Acta de entrega"
        description={`Venta ${venta.numero}`}
        actions={
          <div className="flex gap-2 print:hidden">
            <Button asChild variant="outline" className="h-10">
              <Link href={`/ventas/${venta.id}`}>Volver</Link>
            </Button>
            <BotonImprimir />
          </div>
        }
      />

      <article className="space-y-6 text-sm">
        <header className="space-y-1">
          <h2 className="text-lg font-semibold">Acta de entrega de artículo</h2>
          <p className="text-text-muted text-xs">
            {local?.nombre ?? "Local"}
            {local?.nit ? ` · NIT ${local.nit}` : ""}
          </p>
        </header>

        <section className="grid gap-2 sm:grid-cols-2">
          <p>
            <span className="text-text-muted">Venta: </span>
            {venta.numero}
          </p>
          <p>
            <span className="text-text-muted">Fecha de entrega: </span>
            {formatDateTime(entrega.fecha)}
          </p>
          <p>
            <span className="text-text-muted">Cliente: </span>
            {nombreCliente}
          </p>
          <p>
            <span className="text-text-muted">Documento: </span>
            {cliente?.documento ?? "—"}
          </p>
          <p>
            <span className="text-text-muted">Artículo: </span>
            {articulo?.codigo_interno} · {articulo?.descripcion}
          </p>
          <p>
            <span className="text-text-muted">Serial / placa: </span>
            {articulo?.serial ?? articulo?.placa ?? "—"}
          </p>
          <p>
            <span className="text-text-muted">Recibe: </span>
            {entrega.receptor_nombre}
          </p>
          <p>
            <span className="text-text-muted">Documento del receptor: </span>
            {entrega.receptor_documento ?? "—"}
          </p>
          <p>
            <span className="text-text-muted">Teléfono: </span>
            {entrega.receptor_telefono ?? "—"}
          </p>
        </section>

        {entrega.observaciones ? (
          <p>
            <span className="text-text-muted">Observaciones: </span>
            {entrega.observaciones}
          </p>
        ) : null}

        <p className="leading-6">
          El receptor declara haber recibido el artículo descrito, en las
          condiciones verificadas al momento de la entrega. La venta queda
          registrada en el sistema con la numeración indicada.
        </p>

        <section className="grid gap-8 pt-16 text-xs sm:grid-cols-2">
          <div className="border-border border-t pt-2">
            Firma del cliente / receptor
          </div>
          <div className="border-border border-t pt-2">
            Firma del responsable del local
          </div>
        </section>
      </article>
    </div>
  );
}
