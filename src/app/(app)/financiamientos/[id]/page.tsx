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
  AnularFinanciamientoForm,
  EntregaFinanciamientoForm,
  LiquidacionFinanciamientoForm,
  PagoFinanciamientoForm,
} from "@/features/financiamientos/components/financiamiento-forms";
import { ContratoOficialCard } from "@/features/contratos/components/contrato-oficial-card";
import { BotonRecibo } from "@/features/facturas/components/factura-forms";
import { getFinanciamientoDetalle } from "@/features/financiamientos/queries";
import { EntidadTimeline } from "@/components/trazabilidad/timeline";
import { requireProfile } from "@/lib/auth/guards";
import {
  ESTADO_CUOTA_LABELS,
  ESTADO_FINANCIAMIENTO_LABELS,
  FRECUENCIA_LABELS,
} from "@/lib/financiamientos/estados";
import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Financiamiento" };

export default async function FinanciamientoPage({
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
    financiamiento,
    cliente,
    articulo,
    venta,
    plan,
    cuotas,
    pagos,
    eventos,
    liquidacion,
    entrega,
  } = await getFinanciamientoDetalle(id);

  if (!financiamiento) {
    notFound();
  }

  const esAdmin = ctx.app.rol === "administrador";
  const operativo = ["activo", "al_dia", "en_mora"].includes(
    financiamiento.estado,
  );
  const saldoTotal =
    financiamiento.saldo_capital +
    financiamiento.saldo_interes +
    financiamiento.saldo_mora;
  const liq = (liquidacion ?? {}) as Record<string, unknown>;
  const totalLiquidacion = Number(liq.total ?? 0);
  const penalidad = Number(liq.penalidad ?? 0);
  const nombreCliente = cliente
    ? (cliente.razon_social ??
      [cliente.nombres, cliente.apellidos].filter(Boolean).join(" "))
    : "—";
  const facturaAnulada = venta?.estado === "anulada";
  const puedeEntregar =
    !entrega && !facturaAnulada && venta?.estado_entrega === "pendiente";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Financiamiento ${financiamiento.numero}`}
        description={`${
          ESTADO_FINANCIAMIENTO_LABELS[financiamiento.estado] ??
          financiamiento.estado
        } · Inicio ${formatBusinessDate(financiamiento.fecha_inicio)}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="h-10">
              <Link href="/financiamientos">Volver</Link>
            </Button>
            <Button asChild variant="outline" className="h-10">
              <Link href={`/financiamientos/${financiamiento.id}/contrato`}>
                Contrato
              </Link>
            </Button>
            {financiamiento.estado === "pagado" ? (
              <Button asChild className="h-10">
                <Link
                  href={`/financiamientos/${financiamiento.id}/paz-y-salvo`}
                >
                  Paz y salvo
                </Link>
              </Button>
            ) : null}
            {entrega && venta ? (
              <Button asChild className="h-10">
                <Link href={`/ventas/${venta.id}/acta`}>Acta de entrega</Link>
              </Button>
            ) : null}
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Datos del contrato</CardTitle>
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
            <Dato
              label="Artículo"
              value={
                articulo ? (
                  <Link
                    href={`/inventario/${articulo.id}`}
                    className="text-info underline-offset-2 hover:underline"
                  >
                    {articulo.codigo_interno} · {articulo.descripcion}
                  </Link>
                ) : (
                  "—"
                )
              }
            />
            <Dato
              label="Plan"
              value={plan ? `${plan.nombre} v${plan.version}` : "—"}
            />
            <Dato
              label="Frecuencia"
              value={`${FRECUENCIA_LABELS[financiamiento.frecuencia]} · ${financiamiento.dias_periodo} días`}
            />
            <Dato
              label="Cuotas"
              value={`${financiamiento.cuotas_pagadas}/${financiamiento.numero_cuotas} pagadas`}
            />
            <Dato label="Tasa EA" value={`${financiamiento.tasa_ea}%`} />
            <Dato
              label="Tasa periódica"
              value={`${(Number(financiamiento.tasa_periodo) * 100).toFixed(4)}%`}
            />
            <Dato
              label="Precio de venta"
              value={formatCOP(financiamiento.precio_venta)}
            />
            <Dato
              label="Cuota inicial"
              value={formatCOP(financiamiento.cuota_inicial)}
            />
            <Dato
              label="Monto financiado"
              value={formatCOP(financiamiento.monto_financiado)}
            />
            <Dato
              label="Venta"
              value={
                venta ? (
                  <Link
                    href={`/ventas/${venta.id}`}
                    className="text-info underline-offset-2 hover:underline"
                  >
                    {venta.numero}
                  </Link>
                ) : (
                  "—"
                )
              }
            />
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Saldos</CardTitle>
            <CardDescription>
              Capital sin intereses futuros; mora calculada a hoy.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Linea
              label="Capital pendiente"
              value={formatCOP(financiamiento.saldo_capital)}
            />
            <Linea
              label="Intereses pendientes"
              value={formatCOP(financiamiento.saldo_interes)}
            />
            <Linea label="Mora" value={formatCOP(financiamiento.saldo_mora)} />
            <div className="border-border flex justify-between border-t pt-2 font-semibold">
              <span>Saldo del contrato</span>
              <span className="money">{formatCOP(saldoTotal)}</span>
            </div>
            <p className="text-text-muted text-xs">
              Cuotas vencidas: {financiamiento.cuotas_vencidas}. Valor de cuota:{" "}
              {formatCOP(financiamiento.valor_cuota)}.
            </p>
            {entrega ? (
              <p className="text-success text-xs">
                Entregado el {formatBusinessDate(entrega.fecha)} a{" "}
                {entrega.receptor_nombre}. La garantía sigue bloqueada hasta el
                pago total.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {operativo ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Registrar pago</CardTitle>
              <CardDescription>
                Cuotas, abonos parciales o varias cuotas a la vez.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PagoFinanciamientoForm
                financiamientoId={financiamiento.id}
                saldoTotal={saldoTotal}
              />
            </CardContent>
          </Card>
          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Pago anticipado</CardTitle>
              <CardDescription>
                Liquida capital, interés causado, mora y penalidad sin intereses
                futuros.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LiquidacionFinanciamientoForm
                financiamientoId={financiamiento.id}
                total={totalLiquidacion}
                penalidad={penalidad}
                esAdmin={esAdmin}
              />
            </CardContent>
          </Card>
        </div>
      ) : null}

      {puedeEntregar ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Entrega del artículo</CardTitle>
            <CardDescription>
              La venta está confirmada. Registra quién recibe el artículo; el
              bloqueo de financiamiento continúa.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EntregaFinanciamientoForm
              financiamientoId={financiamiento.id}
              ventaId={financiamiento.venta_id}
            />
          </CardContent>
        </Card>
      ) : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Tabla de cuotas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-border text-text-muted border-b text-left text-xs">
                  <th className="pr-2 pb-2 font-medium">#</th>
                  <th className="pr-2 pb-2 font-medium">Vence</th>
                  <th className="pr-2 pb-2 font-medium">Cuota</th>
                  <th className="pr-2 pb-2 font-medium">Capital</th>
                  <th className="pr-2 pb-2 font-medium">Interés</th>
                  <th className="pr-2 pb-2 font-medium">Mora</th>
                  <th className="pr-2 pb-2 font-medium">Pagado</th>
                  <th className="pb-2 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody>
                {cuotas.map((cuota) => (
                  <tr
                    key={cuota.id}
                    className="border-border border-b last:border-b-0"
                  >
                    <td className="py-2 pr-2">{cuota.numero}</td>
                    <td className="py-2 pr-2 text-xs">
                      {formatBusinessDate(cuota.fecha_vencimiento)}
                    </td>
                    <td className="money py-2 pr-2">
                      {formatCOP(cuota.cuota)}
                    </td>
                    <td className="money py-2 pr-2">
                      {formatCOP(cuota.capital)}
                    </td>
                    <td className="money py-2 pr-2">
                      {formatCOP(cuota.interes)}
                    </td>
                    <td className="money py-2 pr-2">
                      {formatCOP(cuota.mora_calculada)}
                    </td>
                    <td className="money py-2 pr-2">
                      {formatCOP(cuota.monto_pagado)}
                    </td>
                    <td className="py-2 text-xs">
                      {ESTADO_CUOTA_LABELS[cuota.estado] ?? cuota.estado}
                      {cuota.interes_condonado > 0 ? (
                        <span className="text-text-muted">
                          {" "}
                          · interés condonado
                        </span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Pagos</CardTitle>
        </CardHeader>
        <CardContent>
          {pagos.length === 0 ? (
            <p className="text-text-muted text-sm">Sin pagos.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-border text-text-muted border-b text-left text-xs">
                    <th className="pr-2 pb-2 font-medium">Recibo</th>
                    <th className="pr-2 pb-2 font-medium">Fecha</th>
                    <th className="pr-2 pb-2 font-medium">Monto</th>
                    <th className="pr-2 pb-2 font-medium">Mora</th>
                    <th className="pr-2 pb-2 font-medium">Interés</th>
                    <th className="pr-2 pb-2 font-medium">Capital</th>
                    <th className="pr-2 pb-2 font-medium">Penalidad</th>
                    <th className="pr-2 pb-2 font-medium">Concepto</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {pagos.map((pago) => (
                    <tr
                      key={pago.id}
                      className={`border-border border-b last:border-b-0 ${
                        pago.anulado ? "opacity-50" : ""
                      }`}
                    >
                      <td className="py-2 pr-2 font-mono text-xs">
                        {pago.numero_recibo}
                      </td>
                      <td className="py-2 pr-2 text-xs">
                        {formatBusinessDate(pago.fecha_efectiva)}
                      </td>
                      <td className="money py-2 pr-2">
                        {formatCOP(pago.monto)}
                      </td>
                      <td className="money py-2 pr-2">
                        {formatCOP(pago.mora_aplicada)}
                      </td>
                      <td className="money py-2 pr-2">
                        {formatCOP(pago.interes_aplicado)}
                      </td>
                      <td className="money py-2 pr-2">
                        {formatCOP(pago.capital_aplicado)}
                      </td>
                      <td className="money py-2 pr-2">
                        {formatCOP(pago.penalidad_aplicada)}
                      </td>
                      <td className="py-2 pr-2 text-xs">
                        {pago.anulado
                          ? "Anulado"
                          : pago.concepto === "liquidacion"
                            ? "Liquidación"
                            : "Cuota"}
                      </td>
                      <td className="py-2 text-right">
                        <BotonRecibo
                          origenTipo="financiamiento_pago"
                          origenId={pago.id}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Historial</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-xs">
          {eventos.map((evento) => (
            <p key={evento.id}>
              {formatDateTime(evento.fecha)} · {evento.tipo}
            </p>
          ))}
        </CardContent>
      </Card>

      {financiamiento.estado !== "anulado" ? (
        <ContratoOficialCard
          tipo="FIN"
          entidadTipo="financiamiento"
          entidadId={financiamiento.id}
          descripcion="Genera el contrato oficial con tabla de amortización y snapshot de condiciones."
        />
      ) : null}

      {esAdmin && financiamiento.estado !== "anulado" ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Anulación</CardTitle>
            <CardDescription>
              Revierte pagos y cuota inicial en caja, libera la garantía y
              conserva el historial. Bloquea si el artículo ya fue entregado.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AnularFinanciamientoForm financiamientoId={financiamiento.id} />
          </CardContent>
        </Card>
      ) : null}
      <EntidadTimeline entidadTipo="financiamiento" entidadId={financiamiento.id} />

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
