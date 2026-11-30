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
  AbrirCajaForm,
  MovimientoCajaForm,
} from "@/features/caja/components/caja-forms";
import {
  getCajaActual,
  getHistorialCaja,
  getMovimientosCaja,
  getPagosPendientesVerificacion,
  getUltimoCierreCaja,
} from "@/features/caja/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Caja" };

const TIPO_LABELS: Record<string, string> = {
  ingreso: "Ingreso",
  egreso: "Egreso",
  ajuste: "Ajuste",
};

export default async function CajaPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const esAdmin = ctx.app.rol === "administrador";
  const [caja, { movimientos }, historial, ultimoCierre, pagosPendientes] =
    await Promise.all([
      getCajaActual(),
      getMovimientosCaja(),
      getHistorialCaja(),
      getUltimoCierreCaja(),
      getPagosPendientesVerificacion(),
    ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Caja"
        description="Apertura, movimientos, gastos y cierre del turno."
        actions={
          caja.abierta ? (
            <div className="flex gap-2">
              <Button asChild variant="outline" className="h-10">
                <Link href="/caja/gastos">Gastos</Link>
              </Button>
              <Button asChild className="h-10">
                <Link href="/caja/cerrar">Cerrar caja</Link>
              </Button>
            </div>
          ) : null
        }
      />

      {!caja.abierta ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Abrir caja</CardTitle>
            <CardDescription>
              No hay una caja abierta. Registra el saldo inicial para operar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AbrirCajaForm ultimoCierre={ultimoCierre} />
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="ring-border">
              <CardContent>
                <p className="text-text-muted text-xs">Saldo de apertura</p>
                <p className="money mt-1 text-xl font-semibold">
                  {formatCOP(caja.saldo_apertura ?? 0)}
                </p>
              </CardContent>
            </Card>
            <Card className="ring-border">
              <CardContent>
                <p className="text-text-muted text-xs">Saldo esperado</p>
                <p className="money mt-1 text-xl font-semibold">
                  {formatCOP(caja.saldo_esperado ?? 0)}
                </p>
              </CardContent>
            </Card>
            <Card className="ring-border">
              <CardContent>
                <p className="text-text-muted text-xs">Ingresos efectivo</p>
                <p className="money mt-1 text-xl font-semibold text-success">
                  {formatCOP(caja.ingresos_efectivo ?? 0)}
                </p>
              </CardContent>
            </Card>
            <Card className="ring-border">
              <CardContent>
                <p className="text-text-muted text-xs">Egresos efectivo</p>
                <p className="money mt-1 text-xl font-semibold text-danger">
                  {formatCOP(caja.egresos_efectivo ?? 0)}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Registrar movimiento</CardTitle>
              <CardDescription>
                Los métodos distintos de efectivo se registran sin afectar el
                saldo físico.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MovimientoCajaForm esAdmin={esAdmin} />
            </CardContent>
          </Card>
        </>
      )}

      {pagosPendientes.length > 0 ? (
        <Card className="ring-card border-warning-border">
          <CardHeader>
            <CardTitle>Pagos por verificar</CardTitle>
            <CardDescription>
              Transferencias y otros pagos no efectivos pendientes o rechazados.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {pagosPendientes.map((pago) => (
              <div
                key={`${pago.origen}-${pago.id}`}
                className="border-border flex flex-wrap items-center justify-between gap-2 border-b py-2 last:border-b-0"
              >
                <div>
                  <p className="font-medium">
                    {pago.origen} {pago.numero}
                  </p>
                  <p className="text-text-muted text-xs capitalize">
                    {pago.metodo_pago} · {pago.estado_verificacion}
                  </p>
                </div>
                <span className="money">{formatCOP(pago.monto ?? 0)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Movimientos recientes</CardTitle>
          <CardDescription>Últimos movimientos del local.</CardDescription>
        </CardHeader>
        <CardContent>
          {movimientos.length === 0 ? (
            <p className="text-text-muted text-sm">Sin movimientos.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-border text-text-muted border-b text-left text-xs">
                    <th className="pr-3 pb-2 font-medium">Fecha</th>
                    <th className="pr-3 pb-2 font-medium">Tipo</th>
                    <th className="pr-3 pb-2 font-medium">Categoría</th>
                    <th className="pr-3 pb-2 font-medium">Método</th>
                    <th className="pr-3 pb-2 font-medium">Descripción</th>
                    <th className="pr-3 pb-2 text-right font-medium">Monto</th>
                    <th className="pb-2 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {movimientos.map((movimiento) => (
                    <tr
                      key={movimiento.id}
                      className={`border-border border-b ${movimiento.anulado ? "opacity-50" : ""}`}
                    >
                      <td className="py-2 pr-3 text-xs">
                        {formatBusinessDate(movimiento.fecha_efectiva)}
                      </td>
                      <td className="py-2 pr-3">
                        {TIPO_LABELS[movimiento.tipo] ?? movimiento.tipo}
                      </td>
                      <td className="text-text-secondary py-2 pr-3 text-xs">
                        {movimiento.categoria}
                      </td>
                      <td className="text-text-secondary py-2 pr-3 text-xs">
                        {movimiento.metodo_pago}
                      </td>
                      <td className="text-text-secondary max-w-56 truncate py-2 pr-3 text-xs">
                        {movimiento.descripcion}
                      </td>
                      <td className="money py-2 pr-3 text-right">
                        {formatCOP(movimiento.monto)}
                      </td>
                      <td className="py-2 text-xs">
                        {movimiento.anulado ? "Anulado" : "Vigente"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {historial.length > 0 ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Cierres anteriores</CardTitle>
            <CardDescription>
              El saldo contado del último cierre se propone como saldo inicial.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-border text-text-muted border-b text-left text-xs">
                    <th className="pr-3 pb-2 font-medium">Fecha</th>
                    <th className="pr-3 pb-2 font-medium">Apertura</th>
                    <th className="pr-3 pb-2 font-medium">Esperado</th>
                    <th className="pr-3 pb-2 font-medium">Contado</th>
                    <th className="pr-3 pb-2 font-medium">Diferencia</th>
                    <th className="pb-2 font-medium">Cierre</th>
                  </tr>
                </thead>
                <tbody>
                  {historial.map((sesion) => (
                    <tr key={sesion.id} className="border-border border-b">
                      <td className="py-2 pr-3 text-xs">
                        {formatBusinessDate(sesion.fecha)}
                      </td>
                      <td className="money py-2 pr-3">
                        {formatCOP(sesion.saldo_apertura)}
                      </td>
                      <td className="money py-2 pr-3">
                        {formatCOP(sesion.saldo_esperado ?? 0)}
                      </td>
                      <td className="money py-2 pr-3">
                        {formatCOP(sesion.saldo_contado ?? 0)}
                      </td>
                      <td
                        className={`money py-2 pr-3 ${
                          Number(sesion.diferencia ?? 0) === 0
                            ? "text-success"
                            : "text-danger"
                        }`}
                      >
                        {formatCOP(sesion.diferencia ?? 0)}
                      </td>
                      <td className="text-text-secondary py-2 text-xs">
                        {sesion.fecha_cierre
                          ? formatDateTime(sesion.fecha_cierre)
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
