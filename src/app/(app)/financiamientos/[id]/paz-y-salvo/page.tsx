import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BotonImprimir } from "@/features/inventario/components/boton-imprimir";
import { getFinanciamientoDetalle } from "@/features/financiamientos/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Paz y salvo" };

export default async function PazYSalvoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { financiamiento, cliente, articulo, venta, pagos } =
    await getFinanciamientoDetalle(id);

  if (!financiamiento || financiamiento.estado !== "pagado") {
    notFound();
  }

  const supabase = await createClient();
  const { data: local } = await supabase
    .from("locales")
    .select("nombre, nit, direccion, telefono")
    .eq("id", financiamiento.local_id)
    .maybeSingle();

  const nombreCliente = cliente
    ? (cliente.razon_social ??
      [cliente.nombres, cliente.apellidos].filter(Boolean).join(" "))
    : "—";
  const ultimoPago = pagos.filter((pago) => !pago.anulado).at(-1);

  return (
    <div className="mx-auto max-w-3xl space-y-6 print:max-w-none">
      <PageHeader
        title="Paz y salvo"
        description={`${financiamiento.numero} · ${formatBusinessDate(financiamiento.fecha_inicio)}`}
        actions={
          <div className="flex gap-2 print:hidden">
            <Button asChild variant="outline" className="h-10">
              <Link href={`/financiamientos/${financiamiento.id}`}>Volver</Link>
            </Button>
            <BotonImprimir />
          </div>
        }
      />

      <article className="border-border space-y-6 rounded-xl border p-6 text-sm print:border-0 print:p-0">
        <header className="space-y-1">
          <h2 className="text-lg font-semibold">{local?.nombre ?? "Local"}</h2>
          <p className="text-text-muted text-xs">
            {local?.nit ? `NIT ${local.nit}` : ""}
            {local?.direccion ? ` · ${local.direccion}` : ""}
            {local?.telefono ? ` · ${local.telefono}` : ""}
          </p>
        </header>

        <h3 className="text-center text-base font-semibold uppercase">
          Certificado de paz y salvo
        </h3>

        <section className="space-y-3 leading-6">
          <p>
            El local certifica que el cliente <strong>{nombreCliente}</strong>,
            documento <strong>{cliente?.documento ?? "—"}</strong>, pagó la
            totalidad de las obligaciones del financiamiento{" "}
            <strong>{financiamiento.numero}</strong>
            {venta ? (
              <>
                {" "}
                asociado a la venta <strong>{venta.numero}</strong>
              </>
            ) : null}
            .
          </p>
          <p>
            Artículo: <strong>{articulo?.descripcion ?? "—"}</strong>
            {articulo?.placa ? ` · Placa ${articulo.placa}` : ""}
          </p>
          <p>
            Monto financiado:{" "}
            <strong>{formatCOP(financiamiento.monto_financiado)}</strong> ·
            Total del contrato:{" "}
            <strong>{formatCOP(financiamiento.total_a_pagar)}</strong>
          </p>
          <p>
            Saldo pendiente a la fecha: <strong>{formatCOP(0)}</strong>. No
            existen cuotas, intereses ni mora pendientes.
          </p>
          {ultimoPago ? (
            <p>
              Último pago registrado:{" "}
              {formatBusinessDate(ultimoPago.fecha_efectiva)} por{" "}
              {formatCOP(ultimoPago.monto)}.
            </p>
          ) : null}
        </section>

        <section className="grid gap-8 pt-16 text-xs sm:grid-cols-2">
          <div className="border-border border-t pt-2">
            Firma del responsable del local
          </div>
          <div className="border-border border-t pt-2">Firma del cliente</div>
        </section>

        <p className="text-text-muted text-xs">
          Documento generado desde el sistema. Las plantillas legales
          definitivas se incorporarán en una fase posterior.
        </p>
      </article>
    </div>
  );
}
