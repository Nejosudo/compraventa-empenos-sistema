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
  ActualizarPlanAhorroForm,
  AnularAhorroForm,
  AporteAhorroForm,
  AplicarAhorroForm,
  CancelarAhorroForm,
  RetiroAhorroForm,
  type CapacidadAhorro,
} from "@/features/ahorros/components/ahorro-forms";
import { ContratoOficialCard } from "@/features/contratos/components/contrato-oficial-card";
import { BotonRecibo } from "@/features/facturas/components/factura-forms";
import { getAhorroDetalle } from "@/features/ahorros/queries";
import { EntidadTimeline } from "@/components/trazabilidad/timeline";
import { requireProfile } from "@/lib/auth/guards";
import {
  ESTADO_AHORRO_LABELS,
  TIPO_MOVIMIENTO_AHORRO_LABELS,
} from "@/lib/ahorros/estados";
import { FRECUENCIA_LABELS } from "@/lib/financiamientos/estados";
import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Plan de ahorro" };

export default async function AhorroPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const {
    plan,
    cliente,
    articuloObjetivo,
    metricas,
    movimientos,
    aplicaciones,
    capacidad,
  } = await getAhorroDetalle(id);

  if (!plan) {
    notFound();
  }

  const esAdmin = ctx.app.rol === "administrador";
  const operativo = ["activo", "meta_alcanzada"].includes(plan.estado);
  const saldo = metricas?.saldo_actual ?? plan.saldo_actual;
  const nombreCliente = cliente
    ? (cliente.razon_social ??
      [cliente.nombres, cliente.apellidos].filter(Boolean).join(" "))
    : "—";
  const puedeAnular = esAdmin && !plan.anulado && aplicaciones.length === 0;
  const capacidadTipada = (capacidad ?? null) as CapacidadAhorro | null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Ahorro ${plan.numero}`}
        description={`${ESTADO_AHORRO_LABELS[plan.estado] ?? plan.estado} · Meta ${formatBusinessDate(plan.fecha_estimada_meta)}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="h-10">
              <Link href="/ahorros">Volver</Link>
            </Button>
            <Button asChild variant="outline" className="h-10">
              <Link href={`/ahorros/${plan.id}/contrato`}>Contrato</Link>
            </Button>
            <Button asChild className="h-10">
              <Link href={`/ahorros/${plan.id}/estado-cuenta`}>
                Estado de cuenta
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Datos del plan</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <Dato
              label="Cliente"
              value={
                cliente ? (
                  <Link
                    href={`/clientes/${cliente.id}`}
                    className="text-info underline-offset-2 hover:underline"
                  >
                    {nombreCliente}
                  </Link>
                ) : (
                  "—"
                )
              }
            />
            <Dato label="Documento" value={cliente?.documento ?? "—"} />
            <Dato label="Meta" value={formatCOP(plan.meta_monto)} />
            <Dato label="Cuota" value={formatCOP(plan.cuota)} />
            <Dato
              label="Frecuencia"
              value={`${FRECUENCIA_LABELS[plan.frecuencia]} · ${plan.dias_periodo} días`}
            />
            <Dato
              label="Inicio"
              value={formatBusinessDate(plan.fecha_inicio)}
            />
            <Dato
              label="Fecha estimada"
              value={formatBusinessDate(plan.fecha_estimada_meta)}
            />
            <Dato
              label="Tasa EA"
              value={`${plan.tasa_ea}%${plan.tasa_ea === 0 ? " (sin interés)" : ""}`}
            />
            <Dato
              label="Penalidad por retiro"
              value={`${plan.penalidad_retiro_pct}%`}
            />
            <Dato
              label="Artículo objetivo"
              value={
                articuloObjetivo
                  ? `${articuloObjetivo.codigo_interno} · ${articuloObjetivo.descripcion}`
                  : "—"
              }
            />
            {plan.anulado && plan.motivo_anulacion ? (
              <div className="sm:col-span-2">
                <Dato
                  label="Motivo de anulación"
                  value={plan.motivo_anulacion}
                />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Saldo y avance</CardTitle>
            <CardDescription>
              Aportes − retiros + intereses − aplicaciones.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Linea label="Saldo actual" value={formatCOP(saldo)} />
            <Linea
              label="Faltante"
              value={metricas ? formatCOP(metricas.faltante) : "—"}
            />
            <Linea
              label="Avance"
              value={metricas ? `${(metricas.avance * 100).toFixed(1)}%` : "—"}
            />
            <Linea label="Aportes" value={formatCOP(plan.total_aportado)} />
            <Linea label="Retiros" value={formatCOP(plan.total_retirado)} />
            <Linea
              label="Intereses"
              value={formatCOP(plan.interes_acumulado)}
            />
            <Linea label="Aplicado" value={formatCOP(plan.total_aplicado)} />
            <div className="border-border grid gap-1 border-t pt-2 text-xs">
              <p>
                Próximo aporte:{" "}
                {metricas?.proximo_aporte
                  ? formatBusinessDate(metricas.proximo_aporte)
                  : "Meta alcanzada o plan cerrado"}
              </p>
              <p>
                Proyección real:{" "}
                {metricas?.proyeccion_meta
                  ? formatBusinessDate(metricas.proyeccion_meta)
                  : "Sin datos suficientes"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {operativo ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Registrar aporte</CardTitle>
              <CardDescription>
                El aporte entra a caja como ahorro y genera recibo.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AporteAhorroForm planId={plan.id} cuota={plan.cuota} />
            </CardContent>
          </Card>
          {esAdmin ? (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle>Retiro</CardTitle>
                <CardDescription>
                  Requiere identidad verificada y motivo. Aplica penalidad.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RetiroAhorroForm
                  planId={plan.id}
                  saldo={saldo}
                  penalidadPct={plan.penalidad_retiro_pct}
                />
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}

      {esAdmin && operativo ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Condiciones</CardTitle>
              <CardDescription>
                Cambiar meta, cuota, tasa o penalidad recalcula el calendario.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ActualizarPlanAhorroForm
                plan={{
                  id: plan.id,
                  meta_monto: plan.meta_monto,
                  cuota: plan.cuota,
                  frecuencia: plan.frecuencia,
                  tasa_ea: plan.tasa_ea,
                  penalidad_retiro_pct: plan.penalidad_retiro_pct,
                }}
              />
            </CardContent>
          </Card>
          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Cancelar plan</CardTitle>
              <CardDescription>
                Devuelve el saldo con la penalidad pactada y cierra el plan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CancelarAhorroForm planId={plan.id} saldo={saldo} />
            </CardContent>
          </Card>
        </div>
      ) : null}

      {esAdmin && operativo && saldo > 0 ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Aplicar a compra o financiamiento</CardTitle>
            <CardDescription>
              Usa el saldo como pago de contado o cuota inicial. No hay doble
              ingreso de caja.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AplicarAhorroForm
              planId={plan.id}
              saldo={saldo}
              capacidad={capacidadTipada}
            />
          </CardContent>
        </Card>
      ) : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Movimientos</CardTitle>
        </CardHeader>
        <CardContent>
          {movimientos.length === 0 ? (
            <p className="text-text-muted text-sm">Sin movimientos.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-border text-text-muted border-b text-left text-xs">
                    <th className="pr-2 pb-2 font-medium">Fecha</th>
                    <th className="pr-2 pb-2 font-medium">Tipo</th>
                    <th className="pr-2 pb-2 font-medium">Monto</th>
                    <th className="pr-2 pb-2 font-medium">Penalidad</th>
                    <th className="pr-2 pb-2 font-medium">Neto</th>
                    <th className="pr-2 pb-2 font-medium">Método</th>
                    <th className="pr-2 pb-2 font-medium">Recibo</th>
                    <th className="pr-2 pb-2 font-medium">Estado</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {movimientos.map((movimiento) => (
                    <tr
                      key={movimiento.id}
                      className={`border-border border-b last:border-b-0 ${
                        movimiento.anulado ? "opacity-50" : ""
                      }`}
                    >
                      <td className="py-2 pr-2 text-xs">
                        {formatBusinessDate(movimiento.fecha_efectiva)}
                      </td>
                      <td className="py-2 pr-2 text-xs">
                        {TIPO_MOVIMIENTO_AHORRO_LABELS[movimiento.tipo] ??
                          movimiento.tipo}
                      </td>
                      <td className="money py-2 pr-2">
                        {formatCOP(movimiento.monto)}
                      </td>
                      <td className="money py-2 pr-2">
                        {formatCOP(movimiento.penalidad)}
                      </td>
                      <td className="money py-2 pr-2">
                        {formatCOP(movimiento.neto_pagado)}
                      </td>
                      <td className="py-2 pr-2 text-xs">
                        {movimiento.metodo_pago ?? "—"}
                      </td>
                      <td className="py-2 pr-2 font-mono text-xs">
                        {movimiento.recibo ?? "—"}
                      </td>
                      <td className="py-2 pr-2 text-xs">
                        {movimiento.anulado ? "Anulado" : "Vigente"}
                      </td>
                      <td className="py-2 text-right">
                        {movimiento.tipo === "aporte" ||
                        movimiento.tipo === "retiro" ? (
                          <BotonRecibo
                            origenTipo="ahorro_movimiento"
                            origenId={movimiento.id}
                          />
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {aplicaciones.length > 0 ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Aplicaciones</CardTitle>
            <CardDescription>
              El plan no se puede anular mientras tenga saldo aplicado.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {aplicaciones.map((aplicacion) => (
              <div
                key={aplicacion.id}
                className="border-border flex flex-wrap items-center justify-between gap-2 border-b py-2 last:border-b-0"
              >
                <div>
                  <p className="font-medium">
                    {aplicacion.venta_numero
                      ? `Venta ${aplicacion.venta_numero}`
                      : `Financiamiento ${aplicacion.financiamiento_numero ?? "—"}`}
                  </p>
                  <p className="text-text-muted text-xs">
                    {formatBusinessDate(aplicacion.fecha)} ·{" "}
                    {aplicacion.anulado ? "Anulada" : "Vigente"}
                  </p>
                </div>
                <span className="money">
                  {formatCOP(aplicacion.monto_aplicado)}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {!plan.anulado ? (
        <ContratoOficialCard
          tipo="AHO"
          entidadTipo="ahorro"
          entidadId={plan.id}
          descripcion="Genera el contrato oficial con meta, cuota y calendario de aportes."
        />
      ) : null}

      {puedeAnular ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Anulación</CardTitle>
            <CardDescription>
              Solo si no hay saldo aplicado. Revierte aportes y retiros en caja
              y conserva el historial.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AnularAhorroForm planId={plan.id} />
          </CardContent>
        </Card>
      ) : null}

      <p className="text-text-muted text-xs">
        Última actualización: {formatDateTime(plan.updated_at)}
      </p>
      <EntidadTimeline entidadTipo="ahorro" entidadId={plan.id} />

    </div>
  );
}

function Dato({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-text-muted text-xs">{label}</p>
      <p className="break-words">{value || "—"}</p>
    </div>
  );
}

function Linea({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-text-muted">{label}</span>
      <span className="money">{value}</span>
    </div>
  );
}
