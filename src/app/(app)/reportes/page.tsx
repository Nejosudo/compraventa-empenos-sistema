import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/feedback/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getReporte, getReporteDetalle } from "@/features/reportes/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, todayBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reportes" };

type SearchParams = Promise<{ desde?: string; hasta?: string }>;

function fechaValida(value: string | undefined, fallback: string): string {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : fallback;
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

  const [{ data: reporte, error }, detalle] = await Promise.all([
    getReporte(desde, hasta),
    getReporteDetalle(desde, hasta),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reportes"
        description="Ventas, compras, caja, gastos, nómina y utilidad por período."
      />

      <form className="border-border bg-card grid gap-3 rounded-xl border p-4 sm:grid-cols-[180px_180px_auto]">
        <div className="space-y-1">
          <label htmlFor="desde" className="text-text-muted text-xs">
            Desde
          </label>
          <Input
            id="desde"
            name="desde"
            type="date"
            defaultValue={desde}
            className="h-10"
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
            className="h-10"
          />
        </div>
        <div className="flex items-end">
          <Button type="submit" className="h-10">
            Consultar
          </Button>
        </div>
      </form>

      {error || !reporte ? (
        <ErrorState
          title="No pudimos generar el reporte"
          description={error ?? "Revisa el período."}
        />
      ) : (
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
                      <tr
                        key={metodo.metodo_pago}
                        className="border-border border-b"
                      >
                        <td className="py-2 capitalize">
                          {metodo.metodo_pago}
                        </td>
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
                <p className="text-text-muted text-sm">
                  Sin movimientos de ahorro.
                </p>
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
                      <tr
                        key={metodo.metodo_pago}
                        className="border-border border-b"
                      >
                        <td className="py-2 capitalize">
                          {metodo.metodo_pago}
                        </td>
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
                          className={
                            gasto.anulado ? "line-through opacity-60" : ""
                          }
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
                          {formatBusinessDate(pago.fecha_efectiva)} ·{" "}
                          {pago.estado}
                        </span>
                        <span className="money">
                          {formatCOP(pago.monto_total)}
                        </span>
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
              <CardDescription>
                Últimos 100 movimientos del período.
              </CardDescription>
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
                          <td className="py-1.5 pr-2 text-xs">
                            {movimiento.tipo}
                          </td>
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
      )}
    </div>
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
