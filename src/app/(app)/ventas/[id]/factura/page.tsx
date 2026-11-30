import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BotonImprimir } from "@/features/inventario/components/boton-imprimir";
import { getVentaDetalle } from "@/features/ventas/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Factura interna" };

export default async function FacturaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { venta, cliente, factura, items } = await getVentaDetalle(id);

  if (!venta || !factura) {
    notFound();
  }

  const supabase = await createClient();
  const { data: local } = await supabase
    .from("locales")
    .select("nombre, nit, direccion, telefono")
    .eq("id", venta.local_id)
    .maybeSingle();

  const nombreCliente = cliente
    ? (cliente.razon_social ??
      [cliente.nombres, cliente.apellidos].filter(Boolean).join(" "))
    : "—";

  return (
    <div className="mx-auto max-w-3xl space-y-6 print:max-w-none">
      <PageHeader
        title="Factura interna"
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

      <article className="border-border space-y-6 rounded-xl border p-6 print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">{local?.nombre ?? "Local"}</h2>
            <p className="text-text-muted text-xs">
              {local?.nit ? `NIT ${local.nit}` : ""}
              {local?.direccion ? ` · ${local.direccion}` : ""}
              {local?.telefono ? ` · ${local.telefono}` : ""}
            </p>
          </div>
          <div className="text-right text-sm">
            <p className="font-semibold">Factura interna de venta</p>
            <p className="font-mono text-xs">{factura.numero}</p>
            <p className="text-text-muted text-xs">
              {formatBusinessDate(factura.fecha_efectiva)}
            </p>
            {factura.estado === "anulada" ? (
              <p className="text-danger mt-1 text-xs font-semibold">ANULADA</p>
            ) : null}
          </div>
        </header>

        <section className="grid gap-2 text-sm sm:grid-cols-2">
          <p>
            <span className="text-text-muted">Cliente: </span>
            {nombreCliente}
          </p>
          <p>
            <span className="text-text-muted">Documento: </span>
            {cliente?.documento ?? "—"}
          </p>
          <p>
            <span className="text-text-muted">Teléfono: </span>
            {cliente?.telefono ?? "—"}
          </p>
          <p>
            <span className="text-text-muted">Venta: </span>
            {venta.numero}
          </p>
        </section>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-border text-text-muted border-b text-left text-xs">
              <th className="py-2 pr-2 font-medium">Descripción</th>
              <th className="py-2 pr-2 text-right font-medium">Cantidad</th>
              <th className="py-2 pr-2 text-right font-medium">Valor</th>
              <th className="py-2 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-border border-b">
                <td className="py-2 pr-2">{item.descripcion}</td>
                <td className="py-2 pr-2 text-right">{item.cantidad}</td>
                <td className="py-2 pr-2 text-right">
                  {formatCOP(item.valor_unitario)}
                </td>
                <td className="py-2 text-right">{formatCOP(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <section className="ml-auto w-full max-w-xs space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-text-muted">Subtotal</span>
            <span>{formatCOP(factura.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">Descuento</span>
            <span>{formatCOP(factura.descuento)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">Impuestos</span>
            <span>{formatCOP(factura.impuestos)}</span>
          </div>
          <div className="border-border flex justify-between border-t pt-1 font-semibold">
            <span>Total</span>
            <span>{formatCOP(factura.total)}</span>
          </div>
        </section>

        <footer className="text-text-muted border-border border-t pt-3 text-xs">
          Factura interna sin validez electrónica DIAN. Este documento no
          reemplaza la factura electrónica.
        </footer>
      </article>
    </div>
  );
}
