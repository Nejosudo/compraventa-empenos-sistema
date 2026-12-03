import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BotonImprimir } from "@/features/inventario/components/boton-imprimir";
import { getFinanciamientoDetalle } from "@/features/financiamientos/queries";
import { FRECUENCIA_LABELS } from "@/lib/financiamientos/estados";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatCOP } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contrato de financiamiento" };

export default async function ContratoFinanciamientoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { financiamiento, cliente, articulo, plan, cuotas } =
    await getFinanciamientoDetalle(id);

  if (!financiamiento) {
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
  const snapshot = financiamiento.condiciones_snapshot as Record<
    string,
    unknown
  >;
  const moraMensual = Number(snapshot.mora_mensual ?? 0);
  const diasGracia = Number(snapshot.dias_gracia ?? 0);
  const penalidad = Number(snapshot.penalidad_pct ?? 0);

  return (
    <div className="mx-auto max-w-3xl space-y-6 print:max-w-none">
      <PageHeader
        title="Contrato de financiamiento"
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
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">
              {local?.nombre ?? "Local"}
            </h2>
            <p className="text-text-muted text-xs">
              {local?.nit ? `NIT ${local.nit}` : ""}
              {local?.direccion ? ` · ${local.direccion}` : ""}
              {local?.telefono ? ` · ${local.telefono}` : ""}
            </p>
          </div>
          <div className="text-right">
            <p className="font-semibold">Contrato de venta a crédito</p>
            <p className="font-mono text-xs">{financiamiento.numero}</p>
            <p className="text-text-muted text-xs">
              {formatBusinessDate(financiamiento.fecha_inicio)}
            </p>
          </div>
        </header>

        <section className="space-y-2">
          <h3 className="font-semibold">Comparecientes</h3>
          <p>
            <span className="text-text-muted">Cliente: </span>
            {nombreCliente} · Documento {cliente?.documento ?? "—"}
            {cliente?.telefono ? ` · Teléfono ${cliente.telefono}` : ""}
          </p>
          <p>
            <span className="text-text-muted">Artículo financiado: </span>
            {articulo?.codigo_interno} · {articulo?.descripcion}
            {articulo?.serial ? ` · Serial ${articulo.serial}` : ""}
            {articulo?.placa ? ` · Placa ${articulo.placa}` : ""}
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-semibold">Condiciones económicas</h3>
          <p>
            Precio de venta:{" "}
            <strong>{formatCOP(financiamiento.precio_venta)}</strong> · Cuota
            inicial: <strong>{formatCOP(financiamiento.cuota_inicial)}</strong>
          </p>
          <p>
            Monto financiado:{" "}
            <strong>{formatCOP(financiamiento.monto_financiado)}</strong> ·
            Intereses:{" "}
            <strong>{formatCOP(financiamiento.total_intereses)}</strong> · Total
            a pagar: <strong>{formatCOP(financiamiento.total_a_pagar)}</strong>
          </p>
          <p>
            Tasa efectiva anual: <strong>{financiamiento.tasa_ea}%</strong> ·
            Tasa periódica:{" "}
            <strong>
              {(Number(financiamiento.tasa_periodo) * 100).toFixed(4)}%
            </strong>
          </p>
          <p>
            Frecuencia:{" "}
            <strong>{FRECUENCIA_LABELS[financiamiento.frecuencia]}</strong> ·
            Cuotas: <strong>{financiamiento.numero_cuotas}</strong> · Valor de
            cuota: <strong>{formatCOP(financiamiento.valor_cuota)}</strong>
          </p>
          <p>
            Mora mensual: <strong>{moraMensual}%</strong> · Días de gracia:{" "}
            <strong>{diasGracia}</strong> · Penalidad por pago anticipado:{" "}
            <strong>{penalidad}%</strong>
          </p>
          {plan ? (
            <p className="text-text-muted text-xs">
              Plan: {plan.nombre} versión {plan.version}. La última cuota puede
              variar por redondeo.
            </p>
          ) : null}
        </section>

        <section className="space-y-2">
          <h3 className="font-semibold">Tabla de amortización</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-xs">
              <thead>
                <tr className="border-border text-text-muted border-b text-left">
                  <th className="pr-2 pb-1 font-medium">#</th>
                  <th className="pr-2 pb-1 font-medium">Vence</th>
                  <th className="pr-2 pb-1 font-medium">Cuota</th>
                  <th className="pr-2 pb-1 font-medium">Capital</th>
                  <th className="pr-2 pb-1 font-medium">Interés</th>
                  <th className="pb-1 font-medium">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {cuotas.map((cuota) => (
                  <tr
                    key={cuota.id}
                    className="border-border border-b last:border-b-0"
                  >
                    <td className="py-1 pr-2">{cuota.numero}</td>
                    <td className="py-1 pr-2">
                      {formatBusinessDate(cuota.fecha_vencimiento)}
                    </td>
                    <td className="money py-1 pr-2">
                      {formatCOP(cuota.cuota)}
                    </td>
                    <td className="money py-1 pr-2">
                      {formatCOP(cuota.capital)}
                    </td>
                    <td className="money py-1 pr-2">
                      {formatCOP(cuota.interes)}
                    </td>
                    <td className="money py-1">
                      {formatCOP(cuota.saldo_capital)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-2 leading-6">
          <h3 className="font-semibold">Cláusulas básicas</h3>
          <p>
            El cliente se obliga a pagar la cuota inicial y las cuotas en las
            fechas indicadas. La mora se causa por cuota vencida sobre el saldo
            insoluto y no se capitaliza.
          </p>
          <p>
            El artículo permanece bloqueado como garantía del financiamiento
            hasta el pago total o la anulación del contrato. La entrega del
            artículo no extingue la obligación.
          </p>
          <p>
            El pago anticipado liquida el capital pendiente, el interés causado,
            la mora y la penalidad pactada; no cobra intereses futuros.
          </p>
          <p>
            Este contrato es un documento básico imprimible. Las plantillas
            legales definitivas se incorporarán en una fase posterior.
          </p>
        </section>

        <section className="grid gap-8 pt-12 text-xs sm:grid-cols-2">
          <div className="border-border border-t pt-2">Firma del cliente</div>
          <div className="border-border border-t pt-2">
            Firma del responsable del local
          </div>
        </section>

        <p className="text-text-muted text-xs">
          Registrado en el sistema: {formatDateTime(financiamiento.created_at)}
        </p>
      </article>
    </div>
  );
}
