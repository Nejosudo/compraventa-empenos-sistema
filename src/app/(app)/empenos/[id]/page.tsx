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
  AdjudicarEmpenoForm,
  AnularEmpenoForm,
  AnularPagoEmpenoForm,
  PagoEmpenoForm,
  PagoRecuperacionForm,
  PasarRecuperacionForm,
  RenovarEmpenoForm,
  RescatarEmpenoForm,
} from "@/features/empenos/components/empeno-forms";
import { ContratoOficialCard } from "@/features/contratos/components/contrato-oficial-card";
import { BotonRecibo } from "@/features/facturas/components/factura-forms";
import { getEmpenoDetalle } from "@/features/empenos/queries";
import { EntidadTimeline } from "@/components/trazabilidad/timeline";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, formatDateTime, todayBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Empeño" };

const ESTADO_LABELS: Record<string, string> = {
  activo: "Activo",
  proximo: "Próximo a vencer",
  vencido: "Vencido",
  en_recuperacion: "En recuperación",
  rescatado: "Rescatado",
  adjudicado: "Adjudicado",
  anulado: "Anulado",
};

export default async function EmpenoPage({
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
    empeno,
    cliente,
    articulo,
    plan,
    liquidacion,
    pagos,
    prorrogas,
    recuperaciones,
    adjudicacion,
    eventos,
    entrega,
  } = await getEmpenoDetalle(id);

  if (!empeno) {
    notFound();
  }

  const esAdmin = ctx.app.rol === "administrador";
  const liq = (liquidacion ?? {}) as Record<string, unknown>;
  const total = Number(liq.total ?? 0);
  const totalRecuperacion = Number(liq.total_recuperacion ?? total);
  const capital = Number(liq.capital ?? empeno.saldo_capital_cache);
  const interes = Number(liq.interes_total ?? 0);
  const mora = Number(liq.mora_total ?? 0);
  const cargo = Number(liq.cargo ?? 0);
  const nombreCliente = cliente
    ? (cliente.razon_social ??
      [cliente.nombres, cliente.apellidos].filter(Boolean).join(" "))
    : "—";
  const abierto = ["activo", "proximo", "vencido"].includes(empeno.estado);
  const enRecuperacion = empeno.estado === "en_recuperacion";
  const cerrado = ["rescatado", "adjudicado", "anulado"].includes(
    empeno.estado,
  );
  const hoy = todayBusinessDate();
  const ventanaCerrada =
    enRecuperacion &&
    empeno.fecha_limite_recuperacion !== null &&
    empeno.fecha_limite_recuperacion < hoy;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Empeño ${empeno.numero}`}
        description={`${ESTADO_LABELS[empeno.estado] ?? empeno.estado} · Vence ${formatBusinessDate(empeno.fecha_vencimiento)}`}
        actions={
          <div className="flex gap-2">
            <Button asChild variant="outline" className="h-10">
              <Link href="/empenos">Volver</Link>
            </Button>
            <Button asChild variant="outline" className="h-10">
              <Link href={`/empenos/${empeno.id}/contrato`}>Contrato</Link>
            </Button>
            {entrega ? (
              <Button asChild className="h-10">
                <Link href={`/empenos/${empeno.id}/acta`}>Acta</Link>
              </Button>
            ) : null}
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Datos del empeño</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <Dato
              label="Cliente"
              value={
                <Link href={`/clientes/${cliente?.id}`} className="text-info underline-offset-2 hover:underline">
                  {nombreCliente}
                </Link>
              }
            />
            <Dato label="Documento" value={cliente?.documento ?? "—"} />
            <Dato
              label="Artículo"
              value={
                articulo ? (
                  <Link href={`/inventario/${articulo.id}`} className="text-info underline-offset-2 hover:underline">
                    {articulo.codigo_interno} · {articulo.descripcion}
                  </Link>
                ) : (
                  "—"
                )
              }
            />
            <Dato label="Avalúo" value={formatCOP(empeno.valor_avaluo)} />
            <Dato label="Monto prestado" value={formatCOP(empeno.monto_prestado)} />
            <Dato label="Inicio" value={formatBusinessDate(empeno.fecha_inicio)} />
            <Dato label="Plazo" value={`${empeno.plazo_dias} días`} />
            <Dato label="Plan" value={plan ? `${plan.nombre} v${plan.version}` : "—"} />
            {esAdmin ? (
              <Dato label="Tasa mensual" value={`${empeno.tasa_interes_mensual}%`} />
            ) : null}
            {empeno.observaciones ? (
              <div className="sm:col-span-2">
                <Dato label="Observaciones" value={empeno.observaciones} />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Liquidación a hoy</CardTitle>
            <CardDescription>
              Capital, intereses, mora y cargos según el snapshot del contrato.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-text-muted">Capital</span>
              <span className="money">{formatCOP(capital)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Intereses</span>
              <span className="money">{formatCOP(interes)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Mora</span>
              <span className="money">{formatCOP(mora)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Cargos</span>
              <span className="money">{formatCOP(cargo)}</span>
            </div>
            <div className="border-border flex justify-between border-t pt-2 font-semibold">
              <span>Total a pagar</span>
              <span className="money">{formatCOP(total)}</span>
            </div>
            {enRecuperacion ? (
              <div className="border-border flex justify-between border-t pt-2 font-semibold">
                <span>Total de recuperación</span>
                <span className="money">
                  {formatCOP(totalRecuperacion)}
                </span>
              </div>
            ) : null}
            {empeno.monto_recuperacion_extra > 0 ? (
              <p className="text-warning text-xs">
                Incluye monto extra de{" "}
                {formatCOP(empeno.monto_recuperacion_extra)}.
              </p>
            ) : null}
            {empeno.fecha_limite_recuperacion ? (
              <p className="text-text-muted text-xs">
                Límite de recuperación:{" "}
                {formatBusinessDate(empeno.fecha_limite_recuperacion)}
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {abierto ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Registrar pago</CardTitle>
            </CardHeader>
            <CardContent>
              <PagoEmpenoForm empenoId={empeno.id} saldoTotal={total} />
            </CardContent>
          </Card>
          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Renovar</CardTitle>
              <CardDescription>
                Paga intereses, mora y cargos y extiende el plazo.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RenovarEmpenoForm empenoId={empeno.id} plazoActual={empeno.plazo_dias} />
            </CardContent>
          </Card>
        </div>
      ) : null}

      {empeno.estado === "vencido" && esAdmin ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Pasar a recuperación</CardTitle>
            <CardDescription>
              Fija monto extra y fecha límite antes de adjudicar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PasarRecuperacionForm empenoId={empeno.id} />
          </CardContent>
        </Card>
      ) : null}

      {enRecuperacion ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Pago de recuperación</CardTitle>
              <CardDescription>
                Incluye el monto extra y entrega el artículo.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PagoRecuperacionForm
                empenoId={empeno.id}
                totalRecuperacion={totalRecuperacion}
              />
            </CardContent>
          </Card>
          {esAdmin && ventanaCerrada ? (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle>Adjudicar garantía</CardTitle>
                <CardDescription>
                  La ventana de recuperación ya cerró.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdjudicarEmpenoForm empenoId={empeno.id} />
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}

      {total <= 0 && !cerrado ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Rescatar artículo</CardTitle>
            <CardDescription>
              El saldo está en cero. Registra el receptor y entrega la garantía.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RescatarEmpenoForm empenoId={empeno.id} />
          </CardContent>
        </Card>
      ) : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Pagos</CardTitle>
        </CardHeader>
        <CardContent>
          {pagos.length === 0 ? (
            <p className="text-text-muted text-sm">Sin pagos.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-border text-text-muted border-b text-left text-xs">
                    <th className="pr-2 pb-2 font-medium">Recibo</th>
                    <th className="pr-2 pb-2 font-medium">Fecha</th>
                    <th className="pr-2 pb-2 font-medium">Monto</th>
                    <th className="pr-2 pb-2 font-medium">Mora</th>
                    <th className="pr-2 pb-2 font-medium">Interés</th>
                    <th className="pr-2 pb-2 font-medium">Capital</th>
                    <th className="pb-2 font-medium">Estado</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {pagos.map((pago) => (
                    <tr key={pago.id} className={`border-border border-b ${pago.anulado ? "opacity-50" : ""}`}>
                      <td className="py-2 pr-2 font-mono text-xs">{pago.numero_recibo}</td>
                      <td className="py-2 pr-2 text-xs">{formatBusinessDate(pago.fecha_efectiva)}</td>
                      <td className="money py-2 pr-2">{formatCOP(pago.monto)}</td>
                      <td className="money py-2 pr-2">{formatCOP(pago.aplicado_mora)}</td>
                      <td className="money py-2 pr-2">{formatCOP(pago.aplicado_interes)}</td>
                      <td className="money py-2 pr-2">{formatCOP(pago.aplicado_capital)}</td>
                      <td className="py-2 text-xs">{pago.anulado ? "Anulado" : "Vigente"}</td>
                      <td className="py-2 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <BotonRecibo
                            origenTipo="empeno_pago"
                            origenId={pago.id}
                          />
                          {esAdmin && !pago.anulado ? (
                            <AnularPagoEmpenoForm pagoId={pago.id} />
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Prórrogas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-xs">
            {prorrogas.length === 0 ? (
              <p className="text-text-muted text-sm">Sin prórrogas.</p>
            ) : (
              prorrogas.map((prorroga) => (
                <p key={prorroga.id}>
                  {formatBusinessDate(prorroga.fecha_anterior)} →{" "}
                  {formatBusinessDate(prorroga.fecha_nueva)} ·{" "}
                  {formatCOP(prorroga.monto_pagado)}
                </p>
              ))
            )}
          </CardContent>
        </Card>
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Recuperaciones y adjudicación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-xs">
            {recuperaciones.map((recuperacion) => (
              <p key={recuperacion.id}>
                {formatBusinessDate(recuperacion.fecha)} · {recuperacion.recibo} ·{" "}
                {formatCOP(recuperacion.total)}
              </p>
            ))}
            {adjudicacion ? (
              <p>
                Adjudicada {formatBusinessDate(adjudicacion.fecha)} · saldo
                condonado {formatCOP(adjudicacion.saldo_condonado)}
              </p>
            ) : null}
            {recuperaciones.length === 0 && !adjudicacion ? (
              <p className="text-text-muted text-sm">Sin recuperaciones.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>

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

      {empeno.estado !== "anulado" ? (
        <ContratoOficialCard
          tipo="EMP"
          entidadTipo="empeno"
          entidadId={empeno.id}
          descripcion="Genera el contrato oficial en PDF con los datos y condiciones del empeño."
        />
      ) : null}

      {entrega ? (
        <ContratoOficialCard
          tipo="ACTA_DEVOLUCION"
          entidadTipo="empeno"
          entidadId={empeno.id}
          descripcion="Genera el acta oficial de devolución del artículo al cliente."
        />
      ) : null}

      {esAdmin && !cerrado ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Anulación</CardTitle>
            <CardDescription>
              Revierte pagos y desembolso en caja. Conserva el historial.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AnularEmpenoForm empenoId={empeno.id} />
          </CardContent>
        </Card>
      ) : null}
      <EntidadTimeline entidadTipo="empeno" entidadId={empeno.id} />

    </div>
  );
}

function Dato({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-text-muted text-xs">{label}</p>
      <p className="break-words">{value || "—"}</p>
    </div>
  );
}
