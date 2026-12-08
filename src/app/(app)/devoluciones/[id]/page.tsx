import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BotonImprimir } from "@/features/inventario/components/boton-imprimir";
import { getDevolucionDetalle } from "@/features/ventas/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Acta de devolución" };

function nombreCliente(cliente: {
  razon_social: string | null;
  nombres: string | null;
  apellidos: string | null;
} | null): string {
  if (!cliente) return "—";
  return (
    cliente.razon_social ??
    [cliente.nombres, cliente.apellidos].filter(Boolean).join(" ")
  );
}

export default async function DevolucionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { detalle, error } = await getDevolucionDetalle(id);

  if (error || !detalle) {
    notFound();
  }

  const { devolucion, venta, cliente, articulo, local, factura, pagos } = detalle;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Acta de devolución ${devolucion.numero}`}
        description={`Venta ${venta?.numero ?? "—"} · ${formatBusinessDate(devolucion.fecha_efectiva)}`}
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button asChild variant="outline" className="h-10">
              <Link href={`/ventas/${devolucion.venta_id}`}>Volver a la venta</Link>
            </Button>
            <BotonImprimir />
          </div>
        }
      />

      <article className="mx-auto w-full max-w-3xl space-y-5 rounded-xl border border-neutral-300 bg-white p-8 text-sm text-black shadow-sm print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-300 pb-4">
          <div>
            <h2 className="text-lg font-semibold">{local?.nombre ?? "Local"}</h2>
            <p className="text-xs text-neutral-600">
              {local?.nit ? `NIT ${local.nit}` : ""}
              {local?.direccion ? ` · ${local.direccion}` : ""}
              {local?.telefono ? ` · ${local.telefono}` : ""}
            </p>
            <p className="text-xs text-neutral-600">
              {local?.ciudad ? local.ciudad : ""}
              {local?.email ? ` · ${local.email}` : ""}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-neutral-600">Acta de devolución</p>
            <p className="font-mono text-sm font-semibold">{devolucion.numero}</p>
            <p className="text-xs text-neutral-600">
              {formatBusinessDate(devolucion.fecha_efectiva)}
            </p>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Cliente
            </h3>
            <p>{nombreCliente(cliente)}</p>
            <p className="text-xs">
              {cliente?.tipo_documento ?? "—"} {cliente?.documento ?? "—"}
            </p>
            <p className="text-xs">{cliente?.telefono ?? "—"}</p>
            <p className="text-xs">{cliente?.direccion ?? "—"}</p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Venta
            </h3>
            <p>{venta?.numero ?? "—"}</p>
            <p className="text-xs">Total {formatCOP(venta?.total ?? 0)}</p>
            <p className="text-xs">
              Factura {factura?.numero ?? "—"} · {factura?.estado ?? "—"}
            </p>
          </div>
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Artículo recibido
          </h3>
          <p>
            {articulo?.codigo_interno ?? "—"} · {articulo?.descripcion ?? "—"}
          </p>
          <p className="text-xs">
            {[articulo?.marca, articulo?.modelo, articulo?.serial, articulo?.placa]
              .filter(Boolean)
              .join(" · ") || "Sin datos adicionales"}
          </p>
          <p className="text-xs">
            Estado final:{" "}
            {devolucion.estado_articulo === "en_reparacion"
              ? "En reparación"
              : "Disponible para venta"}
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Motivo
            </h3>
            <p className="whitespace-pre-wrap">{devolucion.motivo}</p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Inspección
            </h3>
            <p className="whitespace-pre-wrap">
              {devolucion.inspeccion ?? "Sin observaciones"}
            </p>
          </div>
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Reembolso
          </h3>
          <table className="mt-1 w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-300 text-left text-xs">
                <th className="py-1 pr-2 font-medium">Método</th>
                <th className="py-1 pr-2 font-medium">Referencia</th>
                <th className="py-1 pr-2 font-medium">Fecha</th>
                <th className="py-1 text-right font-medium">Monto</th>
              </tr>
            </thead>
            <tbody>
              {pagos.map((pago, index) => (
                <tr key={`pago-${index}`} className="border-b border-neutral-200">
                  <td className="py-1 pr-2">{String(pago.metodo ?? "—")}</td>
                  <td className="py-1 pr-2">{String(pago.referencia ?? "—")}</td>
                  <td className="py-1 pr-2">
                    {typeof pago.fecha === "string"
                      ? formatBusinessDate(pago.fecha)
                      : "—"}
                  </td>
                  <td className="py-1 text-right">
                    {formatCOP(Number(pago.monto ?? 0))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-right font-semibold">
            Total reembolsado: {formatCOP(devolucion.monto_reembolso)}
          </p>
        </section>

        {devolucion.observaciones ? (
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Observaciones
            </h3>
            <p className="whitespace-pre-wrap">{devolucion.observaciones}</p>
          </section>
        ) : null}

        <section className="grid gap-8 pt-8 sm:grid-cols-2">
          <div className="border-t border-neutral-500 pt-2 text-xs">
            <p>{devolucion.receptor_nombre}</p>
            <p>
              {devolucion.receptor_documento ?? "—"} ·{" "}
              {devolucion.receptor_telefono ?? "—"}
            </p>
            <p className="text-neutral-500">Recibí conforme</p>
          </div>
          <div className="border-t border-neutral-500 pt-2 text-xs">
            <p>Responsable del local</p>
            <p className="text-neutral-500">Entrega y verificación</p>
          </div>
        </section>

        <footer className="border-t border-neutral-300 pt-3 text-xs text-neutral-600">
          Documento interno generado por el sistema. La factura original se
          conserva anulada.
        </footer>
      </article>
    </div>
  );
}
