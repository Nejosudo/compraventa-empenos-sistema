import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BotonImprimir } from "@/features/inventario/components/boton-imprimir";
import { getAhorroDetalle } from "@/features/ahorros/queries";
import {
  ESTADO_AHORRO_LABELS,
  TIPO_MOVIMIENTO_AHORRO_LABELS,
} from "@/lib/ahorros/estados";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, todayBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Estado de cuenta de ahorro" };

export default async function EstadoCuentaAhorroPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { plan, cliente, metricas, movimientos, aplicaciones } =
    await getAhorroDetalle(id);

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
        title="Estado de cuenta"
        description={`${plan.numero} · ${ESTADO_AHORRO_LABELS[plan.estado] ?? plan.estado}`}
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
            </p>
          </div>
          <div className="text-right">
            <p className="font-semibold">Estado de cuenta de ahorro</p>
            <p className="font-mono text-xs">{plan.numero}</p>
            <p className="text-text-muted text-xs">
              Corte {formatBusinessDate(todayBusinessDate())}
            </p>
          </div>
        </header>

        <section className="space-y-1">
          <p>
            <span className="text-text-muted">Cliente: </span>
            {nombreCliente} · Documento {cliente?.documento ?? "—"}
          </p>
          <p>
            <span className="text-text-muted">Meta: </span>
            {formatCOP(plan.meta_monto)} · Cuota: {formatCOP(plan.cuota)}
          </p>
          <p>
            <span className="text-text-muted">Saldo actual: </span>
            <strong>
              {formatCOP(metricas?.saldo_actual ?? plan.saldo_actual)}
            </strong>
            {metricas ? (
              <>
                {" "}
                · Faltante: {formatCOP(metricas.faltante)} · Avance:{" "}
                {(metricas.avance * 100).toFixed(1)}%
              </>
            ) : null}
          </p>
          <p>
            <span className="text-text-muted">Fecha estimada de meta: </span>
            {formatBusinessDate(plan.fecha_estimada_meta)}
            {metricas?.proyeccion_meta
              ? ` · Proyección real: ${formatBusinessDate(metricas.proyeccion_meta)}`
              : ""}
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-semibold">Movimientos</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-xs">
              <thead>
                <tr className="border-border text-text-muted border-b text-left">
                  <th className="pr-2 pb-1 font-medium">Fecha</th>
                  <th className="pr-2 pb-1 font-medium">Tipo</th>
                  <th className="pr-2 pb-1 font-medium">Monto</th>
                  <th className="pr-2 pb-1 font-medium">Penalidad</th>
                  <th className="pr-2 pb-1 font-medium">Neto</th>
                  <th className="pb-1 font-medium">Recibo</th>
                </tr>
              </thead>
              <tbody>
                {movimientos.map((movimiento) => (
                  <tr
                    key={movimiento.id}
                    className={`border-border border-b last:border-b-0 ${
                      movimiento.anulado ? "line-through opacity-60" : ""
                    }`}
                  >
                    <td className="py-1 pr-2">
                      {formatBusinessDate(movimiento.fecha_efectiva)}
                    </td>
                    <td className="py-1 pr-2">
                      {TIPO_MOVIMIENTO_AHORRO_LABELS[movimiento.tipo] ??
                        movimiento.tipo}
                    </td>
                    <td className="money py-1 pr-2">
                      {formatCOP(movimiento.monto)}
                    </td>
                    <td className="money py-1 pr-2">
                      {formatCOP(movimiento.penalidad)}
                    </td>
                    <td className="money py-1 pr-2">
                      {formatCOP(movimiento.neto_pagado)}
                    </td>
                    <td className="py-1 font-mono">
                      {movimiento.recibo ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {aplicaciones.length > 0 ? (
          <section className="space-y-2">
            <h3 className="font-semibold">Aplicaciones</h3>
            <div className="space-y-1 text-xs">
              {aplicaciones.map((aplicacion) => (
                <p key={aplicacion.id}>
                  {formatBusinessDate(aplicacion.fecha)} ·{" "}
                  {aplicacion.venta_numero
                    ? `Venta ${aplicacion.venta_numero}`
                    : `Financiamiento ${aplicacion.financiamiento_numero ?? "—"}`}{" "}
                  · {formatCOP(aplicacion.monto_aplicado)}
                </p>
              ))}
            </div>
          </section>
        ) : null}

        <section className="border-border space-y-1 border-t pt-3 text-xs">
          <p>
            Fórmula: aportes {formatCOP(plan.total_aportado)} − retiros{" "}
            {formatCOP(plan.total_retirado)} + intereses{" "}
            {formatCOP(plan.interes_acumulado)} − aplicaciones{" "}
            {formatCOP(plan.total_aplicado)} ={" "}
            <strong>
              {formatCOP(metricas?.saldo_actual ?? plan.saldo_actual)}
            </strong>
          </p>
          <p className="text-text-muted">
            Documento generado desde el sistema. Las plantillas legales
            definitivas se incorporarán en una fase posterior.
          </p>
        </section>
      </article>
    </div>
  );
}
