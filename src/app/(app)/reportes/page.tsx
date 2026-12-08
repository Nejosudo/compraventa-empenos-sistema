import Link from "next/link";
import { notFound } from "next/navigation";

import { ErrorState } from "@/components/feedback/states";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  getExportaciones,
  getReporte,
  getReporteCartera,
  getReporteDetalle,
  getReporteInventario,
} from "@/features/reportes/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, todayBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

import { ExportarReporte } from "./exportar-reporte";
import { HistorialExportaciones } from "./historial-exportaciones";
import { ReporteTabs, type ReporteVistaTab } from "./reporte-tabs";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reportes" };

type SearchParams = Promise<{
  desde?: string;
  hasta?: string;
  vista?: string;
}>;

const VISTAS: ReporteVistaTab[] = ["operacion", "cartera", "inventario"];

function fechaValida(value: string | undefined, fallback: string): string {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : fallback;
}

function parseVista(value: string | undefined): ReporteVistaTab {
  return VISTAS.includes(value as ReporteVistaTab)
    ? (value as ReporteVistaTab)
    : "operacion";
}

export default async function ReportesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    notFound();
  }

  const hoy = todayBusinessDate();
  const params = await searchParams;
  const desde = fechaValida(params.desde, `${hoy.slice(0, 7)}-01`);
  const hasta = fechaValida(params.hasta, hoy);
  const vista = parseVista(params.vista);
  const exportaciones = await getExportaciones();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reportes"
        description="Operación, cartera e inventario por período."
        actions={<ExportarReporte vista={vista} desde={desde} hasta={hasta} />}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ReporteTabs vista={vista} desde={desde} hasta={hasta} />
        <form className="border-border bg-card flex flex-wrap items-end gap-3 rounded-xl border p-3">
          <input type="hidden" name="vista" value={vista} />
          <div className="space-y-1">
            <label htmlFor="desde" className="text-text-muted text-xs">
              Desde
            </label>
            <Input
              id="desde"
              name="desde"
              type="date"
              defaultValue={desde}
              className="h-9"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="hasta" className="text-text-muted text-xs">
              Hasta
            </label>
            <Input
              id="hasta"
              name="hasta"
              type="date"
              defaultValue={hasta}
              className="h-9"
            />
          </div>
          <Button type="submit" className="h-9">
            Consultar
          </Button>
        </form>
      </div>

      {vista === "operacion" ? (
        <Operacion desde={desde} hasta={hasta} />
      ) : vista === "cartera" ? (
        <Cartera desde={desde} hasta={hasta} />
      ) : (
        <Inventario desde={desde} hasta={hasta} />
      )}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Historial de exportaciones</CardTitle>
          <CardDescription>
            Archivos generados por el local, con enlace firmado de 5 minutos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <HistorialExportaciones exportaciones={exportaciones} />
        </CardContent>
      </Card>
    </div>
  );
}

async function Operacion({ desde, hasta }: { desde: string; hasta: string }) {
  const [{ data: reporte, error }, detalle] = await Promise.all([
    getReporte(desde, hasta),
    getReporteDetalle(desde, hasta),
  ]);

  if (error || !reporte) {
    return (
      <ErrorState
        title="No pudimos generar el reporte"
        description={error ?? "Revisa el período."}
      />
    );
  }

  return (
    <>
      {reporte.caja_abierta ? (
        <div className="border-info-border bg-info-surface text-info rounded-xl border p-3 text-sm">
          Hay una caja abierta: las cifras de caja son preliminares hasta el
          cierre.
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          title="Ventas netas"
          value={formatCOP(reporte.ventas_total)}
          detail={`${reporte.ventas_count} venta(s)`}
        />
        <Kpi
          title="Costo de ventas"
          value={formatCOP(reporte.costo_ventas)}
          detail="Costo congelado"
        />
        <Kpi
          title="Utilidad bruta"
          value={formatCOP(reporte.utilidad_bruta)}
          detail="Ventas - costo"
        />
        <Kpi
          title="Utilidad neta"
          value={formatCOP(reporte.utilidad_neta)}
          detail="Bruta - gastos - nómina"
        />
        <Kpi
          title="Compras"
          value={formatCOP(reporte.compras_total)}
          detail={`${reporte.compras_count} compra(s)`}
        />
        <Kpi
          title="Gastos"
          value={formatCOP(reporte.gastos_total)}
          detail="Gastos operativos"
        />
        <Kpi
          title="Nómina"
          value={formatCOP(reporte.nomina_total)}
          detail="Pagos del período"
        />
        <Kpi
          title="Flujo operativo"
          value={formatCOP(reporte.flujo_total)}
          detail={`Efectivo ${formatCOP(reporte.flujo_efectivo)}`}
        />
        <Kpi
          title="Ahorro neto"
          value={formatCOP(reporte.ahorro_neto)}
          detail={`Aportes ${formatCOP(reporte.ahorro_aportes)} · Retiros ${formatCOP(reporte.ahorro_retiros)}`}
        />
        <Kpi
          title="Flujo total de caja"
          value={formatCOP(reporte.flujo_caja_total)}
          detail="Operativo + ahorro"
        />
        <Kpi
          title="Pagos por verificar"
          value={String(reporte.pagos_pendientes_count)}
          detail={formatCOP(reporte.pagos_pendientes_total)}
        />
      </div>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Pagos por método</CardTitle>
          <CardDescription>
            Ingresos y egresos operativos del período. El ahorro se muestra
            separado para no inflar ventas ni utilidad.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {reporte.por_metodo.length === 0 ? (
            <p className="text-text-muted text-sm">Sin movimientos.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-border text-text-muted border-b text-left text-xs">
                  <th className="pb-2 font-medium">Método</th>
                  <th className="pb-2 text-right font-medium">Ingresos</th>
                  <th className="pb-2 text-right font-medium">Egresos</th>
                  <th className="pb-2 text-right font-medium">Neto</th>
                </tr>
              </thead>
              <tbody>
                {reporte.por_metodo.map((metodo) => (
                  <tr key={metodo.metodo_pago} className="border-border border-b">
                    <td className="py-2 capitalize">{metodo.metodo_pago}</td>
                    <td className="money py-2 text-right">
                      {formatCOP(metodo.ingresos)}
                    </td>
                    <td className="money py-2 text-right">
                      {formatCOP(metodo.egresos)}
                    </td>
                    <td className="money py-2 text-right">
                      {formatCOP(metodo.ingresos - metodo.egresos)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Ahorro por método</CardTitle>
          <CardDescription>
            Aportes y retiros del pasivo de ahorro, separados del flujo
            operativo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {reporte.por_metodo_ahorro.length === 0 ? (
            <p className="text-text-muted text-sm">Sin movimientos de ahorro.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-border text-text-muted border-b text-left text-xs">
                  <th className="pb-2 font-medium">Método</th>
                  <th className="pb-2 text-right font-medium">Aportes</th>
                  <th className="pb-2 text-right font-medium">Retiros</th>
                  <th className="pb-2 text-right font-medium">Neto</th>
                </tr>
              </thead>
              <tbody>
                {reporte.por_metodo_ahorro.map((metodo) => (
                  <tr key={metodo.metodo_pago} className="border-border border-b">
                    <td className="py-2 capitalize">{metodo.metodo_pago}</td>
                    <td className="money py-2 text-right">
                      {formatCOP(metodo.ingresos)}
                    </td>
                    <td className="money py-2 text-right">
                      {formatCOP(metodo.egresos)}
                    </td>
                    <td className="money py-2 text-right">
                      {formatCOP(metodo.ingresos - metodo.egresos)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Ventas del período</CardTitle>
          </CardHeader>
          <CardContent>
            {detalle.ventas.length === 0 ? (
              <p className="text-text-muted text-sm">Sin ventas.</p>
            ) : (
              <DetalleTabla
                rows={detalle.ventas.map((venta) => ({
                  id: venta.id,
                  href: `/ventas/${venta.id}`,
                  titulo: venta.numero,
                  fecha: venta.fecha_efectiva,
                  monto: venta.total,
                  estado: venta.estado,
                }))}
              />
            )}
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Compras del período</CardTitle>
          </CardHeader>
          <CardContent>
            {detalle.compras.length === 0 ? (
              <p className="text-text-muted text-sm">Sin compras.</p>
            ) : (
              <DetalleTabla
                rows={detalle.compras.map((compra) => ({
                  id: compra.id,
                  href: `/compras/${compra.id}`,
                  titulo: compra.numero,
                  fecha: compra.fecha_efectiva,
                  monto: compra.precio_compra,
                  estado: compra.estado,
                }))}
              />
            )}
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Gastos del período</CardTitle>
          </CardHeader>
          <CardContent>
            {detalle.gastos.length === 0 ? (
              <p className="text-text-muted text-sm">Sin gastos.</p>
            ) : (
              <div className="space-y-1 text-sm">
                {detalle.gastos.map((gasto) => (
                  <div
                    key={gasto.id}
                    className="border-border flex justify-between gap-2 border-b py-1 text-xs last:border-b-0"
                  >
                    <span
                      className={gasto.anulado ? "line-through opacity-60" : ""}
                    >
                      {formatBusinessDate(gasto.fecha_efectiva)} ·{" "}
                      {gasto.descripcion}
                    </span>
                    <span className="money">{formatCOP(gasto.monto)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Nómina del período</CardTitle>
          </CardHeader>
          <CardContent>
            {detalle.nomina.length === 0 ? (
              <p className="text-text-muted text-sm">Sin nómina.</p>
            ) : (
              <div className="space-y-1 text-sm">
                {detalle.nomina.map((pago) => (
                  <div
                    key={pago.id}
                    className="border-border flex justify-between gap-2 border-b py-1 text-xs last:border-b-0"
                  >
                    <span
                      className={
                        pago.estado === "anulado"
                          ? "line-through opacity-60"
                          : ""
                      }
                    >
                      {formatBusinessDate(pago.fecha_efectiva)} · {pago.estado}
                    </span>
                    <span className="money">{formatCOP(pago.monto_total)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Movimientos de caja</CardTitle>
          <CardDescription>Últimos 100 movimientos del período.</CardDescription>
        </CardHeader>
        <CardContent>
          {detalle.caja.length === 0 ? (
            <p className="text-text-muted text-sm">Sin movimientos.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-border text-text-muted border-b text-left text-xs">
                    <th className="pr-2 pb-2 font-medium">Fecha</th>
                    <th className="pr-2 pb-2 font-medium">Tipo</th>
                    <th className="pr-2 pb-2 font-medium">Categoría</th>
                    <th className="pr-2 pb-2 font-medium">Método</th>
                    <th className="pr-2 pb-2 font-medium">Descripción</th>
                    <th className="pb-2 text-right font-medium">Monto</th>
                  </tr>
                </thead>
                <tbody>
                  {detalle.caja.map((movimiento) => (
                    <tr
                      key={movimiento.id}
                      className={`border-border border-b ${movimiento.anulado ? "opacity-50" : ""}`}
                    >
                      <td className="py-1.5 pr-2 text-xs">
                        {formatBusinessDate(movimiento.fecha_efectiva)}
                      </td>
                      <td className="py-1.5 pr-2 text-xs">{movimiento.tipo}</td>
                      <td className="py-1.5 pr-2 text-xs">
                        {movimiento.categoria}
                      </td>
                      <td className="py-1.5 pr-2 text-xs">
                        {movimiento.metodo_pago}
                      </td>
                      <td className="max-w-64 truncate py-1.5 pr-2 text-xs">
                        {movimiento.descripcion}
                      </td>
                      <td className="money py-1.5 text-right">
                        {formatCOP(movimiento.monto)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

async function Cartera({ desde, hasta }: { desde: string; hasta: string }) {
  const { data, error } = await getReporteCartera(desde, hasta);

  if (error || !data) {
    return (
      <ErrorState
        title="No pudimos generar el reporte de cartera"
        description={error ?? "Revisa el período."}
      />
    );
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          title="Empeños activos"
          value={String(data.empenos.activos)}
          detail={`${data.empenos.vencidos} vencido(s) · ${data.empenos.en_recuperacion} en recuperación`}
        />
        <Kpi
          title="Capital de empeños"
          value={formatCOP(data.empenos.capital_por_recuperar)}
          detail="Saldo de capital por recuperar"
        />
        <Kpi
          title="Interés de empeños"
          value={formatCOP(data.empenos.interes_por_cobrar)}
          detail="Interés, mora y cargo pendiente"
        />
        <Kpi
          title="Recuperado del período"
          value={formatCOP(
            data.empenos.recuperado_periodo +
              data.financiamientos.recuperado_periodo,
          )}
          detail="Pagos de empeños y financiamientos"
        />
        <Kpi
          title="Financiamientos activos"
          value={String(data.financiamientos.activos)}
          detail={`${data.financiamientos.clientes_en_mora} cliente(s) en mora`}
        />
        <Kpi
          title="Capital financiado"
          value={formatCOP(data.financiamientos.saldo_capital)}
          detail={`Colocado en el período ${formatCOP(data.financiamientos.capital_colocado_periodo)}`}
        />
        <Kpi
          title="Cuotas vencidas"
          value={String(data.financiamientos.cuotas_vencidas)}
          detail={`Mora ${formatCOP(data.financiamientos.mora)}`}
        />
        <Kpi
          title="Saldo de ahorro"
          value={formatCOP(data.ahorro.saldo_total)}
          detail={`${data.ahorro.planes_activos} plan(es) activo(s)`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <TablaIndicadores
          titulo="Empeños"
          descripcion="Capital e interés pendiente de los empeños vigentes."
          filas={[
            ["Activos", String(data.empenos.activos)],
            ["Vencidos", String(data.empenos.vencidos)],
            ["En recuperación", String(data.empenos.en_recuperacion)],
            [
              "Colocados en el período",
              String(data.empenos.colocados_periodo),
            ],
            [
              "Capital colocado",
              formatCOP(data.empenos.capital_colocado_periodo),
            ],
            [
              "Capital por recuperar",
              formatCOP(data.empenos.capital_por_recuperar),
            ],
            [
              "Interés por cobrar",
              formatCOP(data.empenos.interes_por_cobrar),
            ],
            [
              "Recuperado en el período",
              formatCOP(data.empenos.recuperado_periodo),
            ],
          ]}
        />
        <TablaIndicadores
          titulo="Financiamientos"
          descripcion="Capital colocado, saldo y mora de la cartera."
          filas={[
            ["Activos", String(data.financiamientos.activos)],
            [
              "Colocados en el período",
              String(data.financiamientos.colocados_periodo),
            ],
            [
              "Capital colocado",
              formatCOP(data.financiamientos.capital_colocado_periodo),
            ],
            [
              "Saldo de capital",
              formatCOP(data.financiamientos.saldo_capital),
            ],
            [
              "Saldo de interés",
              formatCOP(data.financiamientos.saldo_interes),
            ],
            ["Mora", formatCOP(data.financiamientos.mora)],
            ["Cuotas vencidas", String(data.financiamientos.cuotas_vencidas)],
            ["Clientes en mora", String(data.financiamientos.clientes_en_mora)],
            [
              "Recuperado en el período",
              formatCOP(data.financiamientos.recuperado_periodo),
            ],
          ]}
        />
        <TablaIndicadores
          titulo="Ahorro"
          descripcion="Pasivo de ahorro separado de los ingresos del negocio."
          filas={[
            ["Planes activos", String(data.ahorro.planes_activos)],
            ["Saldo total", formatCOP(data.ahorro.saldo_total)],
            ["Aportes del período", formatCOP(data.ahorro.aportes_periodo)],
            ["Retiros del período", formatCOP(data.ahorro.retiros_periodo)],
          ]}
        />
      </div>

      <p className="text-text-muted text-xs">
        El capital colocado y por recuperar no es ingreso ni utilidad. Los
        contratos anulados se excluyen de los saldos.
      </p>
    </>
  );
}

async function Inventario({ desde, hasta }: { desde: string; hasta: string }) {
  const { data, error } = await getReporteInventario(desde, hasta);

  if (error || !data) {
    return (
      <ErrorState
        title="No pudimos generar el reporte de inventario"
        description={error ?? "Revisa el período."}
      />
    );
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          title="Inventario propio"
          value={`${data.inventario.propio.unidades} unidad(es)`}
          detail={`Costo ${formatCOP(data.inventario.propio.costo)}`}
        />
        <Kpi
          title="Precio de venta"
          value={formatCOP(data.inventario.propio.precio)}
          detail="Inventario propio disponible"
        />
        <Kpi
          title="Ventas del período"
          value={formatCOP(data.ventas.total)}
          detail={`${data.ventas.count} venta(s)`}
        />
        <Kpi
          title="Utilidad bruta"
          value={formatCOP(data.ventas.utilidad)}
          detail={`Margen ${data.ventas.margen_pct?.toFixed(2) ?? "—"}%`}
        />
        <Kpi
          title="Costo de ventas"
          value={formatCOP(data.ventas.costo)}
          detail="Costo congelado de las ventas"
        />
        <Kpi
          title="Rotación"
          value={data.rotacion.valor?.toFixed(2) ?? "—"}
          detail={`Inventario promedio ${formatCOP(data.rotacion.inventario_promedio)}`}
        />
        <Kpi
          title="Sin movimiento"
          value={String(data.sin_movimiento)}
          detail="Artículos sin compra ni venta en el período"
        />
        <Kpi
          title="Sin costo"
          value={String(data.sin_costo)}
          detail="Excluidos del margen"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Inventario por propiedad</CardTitle>
            <CardDescription>
              El inventario propio se separa de garantías y adjudicados.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-border text-text-muted border-b text-left text-xs">
                  <th className="pb-2 font-medium">Propiedad</th>
                  <th className="pb-2 text-right font-medium">Unidades</th>
                  <th className="pb-2 text-right font-medium">Costo</th>
                  <th className="pb-2 text-right font-medium">Precio</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Propio", data.inventario.propio],
                  ["Garantía", data.inventario.garantia],
                  ["Adjudicado", data.inventario.adjudicado],
                ].map(([nombre, fila]) => {
                  const item = fila as {
                    unidades: number;
                    costo: number;
                    precio: number;
                  };
                  return (
                    <tr key={nombre as string} className="border-border border-b">
                      <td className="py-2">{nombre as string}</td>
                      <td className="py-2 text-right">{item.unidades}</td>
                      <td className="money py-2 text-right">
                        {formatCOP(item.costo)}
                      </td>
                      <td className="money py-2 text-right">
                        {formatCOP(item.precio)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <TablaIndicadores
          titulo="Ventas y rotación"
          descripcion="Rotación = costo vendido / inventario promedio del período."
          filas={[
            ["Ventas", String(data.ventas.count)],
            ["Total vendido", formatCOP(data.ventas.total)],
            ["Costo de ventas", formatCOP(data.ventas.costo)],
            ["Utilidad bruta", formatCOP(data.ventas.utilidad)],
            [
              "Margen",
              `${data.ventas.margen_pct?.toFixed(2) ?? "—"}%`,
            ],
            [
              "Inventario inicial estimado",
              formatCOP(data.rotacion.inventario_inicial),
            ],
            [
              "Inventario promedio",
              formatCOP(data.rotacion.inventario_promedio),
            ],
            ["Rotación", data.rotacion.valor?.toFixed(2) ?? "—"],
          ]}
        />
      </div>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Artículos sin costo</CardTitle>
          <CardDescription>
            Se excluyen del margen y se listan para completar el costo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.detalle_sin_costo.length === 0 ? (
            <p className="text-text-muted text-sm">Sin artículos sin costo.</p>
          ) : (
            <div className="space-y-1 text-sm">
              {data.detalle_sin_costo.map((item) => (
                <div
                  key={item.codigo_interno}
                  className="border-border flex flex-wrap items-center justify-between gap-2 border-b py-1 text-xs last:border-b-0"
                >
                  <span className="font-medium">{item.codigo_interno}</span>
                  <span className="text-text-muted">{item.descripcion}</span>
                  <span className="text-text-muted">{item.estado}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function TablaIndicadores({
  titulo,
  descripcion,
  filas,
}: {
  titulo: string;
  descripcion: string;
  filas: Array<[string, string]>;
}) {
  return (
    <Card className="ring-border">
      <CardHeader>
        <CardTitle>{titulo}</CardTitle>
        <CardDescription>{descripcion}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          {filas.map(([etiqueta, valor]) => (
            <div
              key={etiqueta}
              className="border-border flex items-center justify-between gap-3 border-b py-1.5 text-xs last:border-b-0"
            >
              <span className="text-text-muted">{etiqueta}</span>
              <span className="money text-right font-medium">{valor}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function Kpi({
  title,
  value,
  detail,
}: {
  title: string;
  value: string;
  detail: string;
}) {
  return (
    <Card className="ring-border">
      <CardContent>
        <p className="text-text-muted text-xs">{title}</p>
        <p className="money mt-1 text-xl font-semibold">{value}</p>
        <p className="text-text-muted mt-1 text-xs">{detail}</p>
      </CardContent>
    </Card>
  );
}

function DetalleTabla({
  rows,
}: {
  rows: Array<{
    id: string;
    href: string;
    titulo: string;
    fecha: string;
    monto: number;
    estado: string;
  }>;
}) {
  return (
    <div className="space-y-1 text-sm">
      {rows.map((row) => (
        <div
          key={row.id}
          className="border-border flex flex-wrap items-center justify-between gap-2 border-b py-1 text-xs last:border-b-0"
        >
          <Link
            href={row.href}
            className="text-info underline-offset-2 hover:underline"
          >
            {row.titulo}
          </Link>
          <span className="text-text-muted">
            {formatBusinessDate(row.fecha)}
          </span>
          <span className="text-text-muted">{row.estado}</span>
          <span className="money">{formatCOP(row.monto)}</span>
        </div>
      ))}
    </div>
  );
}
