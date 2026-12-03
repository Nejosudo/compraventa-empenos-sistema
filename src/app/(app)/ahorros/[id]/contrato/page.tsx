import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BotonImprimir } from "@/features/inventario/components/boton-imprimir";
import {
  getAhorroDetalle,
  getCalendarioAhorro,
} from "@/features/ahorros/queries";
import { FRECUENCIA_LABELS } from "@/lib/financiamientos/estados";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatCOP } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contrato de ahorro" };

export default async function ContratoAhorroPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const [{ plan, cliente, articuloObjetivo }, { calendario }] =
    await Promise.all([getAhorroDetalle(id), getCalendarioAhorro(id)]);

  if (!plan) {
    notFound();
  }

  const supabase = await createClient();
  const { data: local } = await supabase
    .from("locales")
    .select("nombre, nit, direccion, telefono")
    .eq("id", plan.local_id)
    .maybeSingle();

  const nombreCliente = cliente
    ? (cliente.razon_social ??
      [cliente.nombres, cliente.apellidos].filter(Boolean).join(" "))
    : "—";

  return (
    <div className="mx-auto max-w-3xl space-y-6 print:max-w-none">
      <PageHeader
        title="Contrato de ahorro programado"
        description={`${plan.numero} · ${formatBusinessDate(plan.fecha_inicio)}`}
        actions={
          <div className="flex gap-2 print:hidden">
            <Button asChild variant="outline" className="h-10">
              <Link href={`/ahorros/${plan.id}`}>Volver</Link>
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
            <p className="font-semibold">Contrato de ahorro programado</p>
            <p className="font-mono text-xs">{plan.numero}</p>
            <p className="text-text-muted text-xs">
              {formatBusinessDate(plan.fecha_inicio)}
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
          {articuloObjetivo ? (
            <p>
              <span className="text-text-muted">Artículo objetivo: </span>
              {articuloObjetivo.codigo_interno} · {articuloObjetivo.descripcion}
            </p>
          ) : null}
        </section>

        <section className="space-y-2">
          <h3 className="font-semibold">Condiciones</h3>
          <p>
            Meta de ahorro: <strong>{formatCOP(plan.meta_monto)}</strong> ·
            Cuota: <strong>{formatCOP(plan.cuota)}</strong>
          </p>
          <p>
            Frecuencia: <strong>{FRECUENCIA_LABELS[plan.frecuencia]}</strong> ·{" "}
            {plan.dias_periodo} días · Inicio:{" "}
            <strong>{formatBusinessDate(plan.fecha_inicio)}</strong>
          </p>
          <p>
            Fecha estimada de meta:{" "}
            <strong>{formatBusinessDate(plan.fecha_estimada_meta)}</strong>
          </p>
          <p>
            Tasa efectiva anual: <strong>{plan.tasa_ea}%</strong>
            {plan.tasa_ea === 0 ? " (sin interés)" : ""} · Penalidad por retiro:{" "}
            <strong>{plan.penalidad_retiro_pct}%</strong>
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-semibold">Calendario de aportes</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-xs">
              <thead>
                <tr className="border-border text-text-muted border-b text-left">
                  <th className="pr-2 pb-1 font-medium">#</th>
                  <th className="pr-2 pb-1 font-medium">Fecha</th>
                  <th className="pr-2 pb-1 font-medium">Aporte</th>
                  <th className="pb-1 font-medium">Acumulado</th>
                </tr>
              </thead>
              <tbody>
                {(calendario?.cuotas ?? []).map((cuota) => (
                  <tr
                    key={cuota.numero}
                    className="border-border border-b last:border-b-0"
                  >
                    <td className="py-1 pr-2">{cuota.numero}</td>
                    <td className="py-1 pr-2">
                      {formatBusinessDate(cuota.fecha)}
                    </td>
                    <td className="money py-1 pr-2">
                      {formatCOP(cuota.monto)}
                    </td>
                    <td className="money py-1">{formatCOP(cuota.acumulado)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-2 leading-6">
          <h3 className="font-semibold">Cláusulas básicas</h3>
          <p>
            El cliente se obliga a aportar la cuota indicada en las fechas del
            calendario. Los aportes se registran en una cuenta de ahorro
            separada y no se consideran ingreso del local.
          </p>
          <p>
            Los retiros requieren autorización del administrador, verificación
            de identidad y motivo. Si el plan prevé penalidad, se descuenta del
            monto retirado.
          </p>
          <p>
            El saldo puede aplicarse a la compra de un artículo o como cuota
            inicial de un financiamiento. Si se aplica, no se devuelve en
            efectivo y el plan queda cerrado cuando el saldo llega a cero.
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
          Aceptado en el sistema:{" "}
          {plan.aceptado_en ? formatDateTime(plan.aceptado_en) : "—"}
        </p>
      </article>
    </div>
  );
}
