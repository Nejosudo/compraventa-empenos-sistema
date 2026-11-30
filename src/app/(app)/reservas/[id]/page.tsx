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
  CancelarReservaForm,
  ConvertirReservaForm,
  ExtenderReservaForm,
  VerificarPagoReservaForm,
} from "@/features/reservas/components/reserva-forms";
import { getReservaDetalle } from "@/features/reservas/queries";
import { DocumentDownloadButton } from "@/features/storage/components/document-download-button";
import { DocumentUpload } from "@/features/storage/components/document-upload";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reserva" };

const ESTADO_LABELS: Record<string, string> = {
  activa: "Activa",
  convertida: "Convertida",
  vencida: "Vencida",
  cancelada: "Cancelada",
};

const RESULTADO_LABELS: Record<string, string> = {
  retenido: "Abono retenido",
  devuelto: "Abono devuelto",
  acreditado: "Saldo a favor",
};

export default async function ReservaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { reserva, cliente, articulo, venta } = await getReservaDetalle(id);

  if (!reserva) {
    notFound();
  }

  const esAdmin = ctx.app.rol === "administrador";
  const nombreCliente = cliente
    ? (cliente.razon_social ??
      [cliente.nombres, cliente.apellidos].filter(Boolean).join(" "))
    : "—";
  const total = articulo?.precio_venta ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reserva de artículo"
        description={`${ESTADO_LABELS[reserva.estado] ?? reserva.estado} · ${formatBusinessDate(reserva.fecha_reserva)}`}
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/reservas">Volver</Link>
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Datos</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <Dato
              label="Cliente"
              value={
                <Link
                  href={`/clientes/${cliente?.id}`}
                  className="text-info underline-offset-2 hover:underline"
                >
                  {nombreCliente}
                </Link>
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
            <Dato label="Precio del artículo" value={formatCOP(total)} />
            <Dato label="Abono" value={formatCOP(reserva.monto_abono)} />
            <Dato label="Método del abono" value={reserva.metodo_pago} />
            <Dato
              label="Fecha límite"
              value={formatBusinessDate(reserva.fecha_limite)}
            />
            <Dato
              label="Resultado del abono"
              value={
                reserva.resultado_abono
                  ? (RESULTADO_LABELS[reserva.resultado_abono] ??
                    reserva.resultado_abono)
                  : null
              }
            />
            {reserva.condiciones ? (
              <div className="sm:col-span-2">
                <Dato label="Condiciones" value={reserva.condiciones} />
              </div>
            ) : null}
            {reserva.motivo_cancelacion ? (
              <div className="sm:col-span-2">
                <Dato
                  label="Motivo de cierre"
                  value={reserva.motivo_cancelacion}
                />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Abono y verificación</CardTitle>
            <CardDescription>
              Los abonos no efectivos requieren comprobante o justificación del
              administrador.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p>
                <span className="text-text-muted">Estado: </span>
                {reserva.estado_verificacion}
              </p>
              {reserva.nota_verificacion ? (
                <p className="text-text-muted text-xs">
                  Nota: {reserva.nota_verificacion}
                </p>
              ) : null}
            </div>

            {reserva.comprobante_documento_id ? (
              <div className="flex items-center gap-2">
                <span className="text-text-muted text-xs">
                  Comprobante adjunto
                </span>
                <DocumentDownloadButton
                  documentoId={reserva.comprobante_documento_id}
                />
              </div>
            ) : null}

            {reserva.metodo_pago !== "efectivo" && reserva.estado === "activa" ? (
              <details className="text-xs">
                <summary className="text-info cursor-pointer">
                  {reserva.comprobante_documento_id
                    ? "Reemplazar comprobante"
                    : "Adjuntar comprobante"}
                </summary>
                <div className="mt-2">
                  <DocumentUpload
                    entidadTipo="pago_reserva"
                    entidadId={reserva.id}
                    titulo="comprobante"
                  />
                </div>
              </details>
            ) : null}

            {esAdmin &&
            reserva.metodo_pago !== "efectivo" &&
            reserva.estado === "activa" ? (
              <VerificarPagoReservaForm reservaId={reserva.id} />
            ) : null}
          </CardContent>
        </Card>
      </div>

      {reserva.estado === "activa" ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Convertir en venta</CardTitle>
            <CardDescription>
              El abono se aplica como pago. Solo se cobra el saldo restante.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ConvertirReservaForm
              reservaId={reserva.id}
              total={total}
              abono={reserva.monto_abono}
              estadoVerificacion={reserva.estado_verificacion}
              esAdmin={esAdmin}
            />
          </CardContent>
        </Card>
      ) : null}

      {reserva.estado === "convertida" && venta ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Venta generada</CardTitle>
            <CardDescription>
              {venta.numero} · {formatCOP(venta.total)} · {venta.estado}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href={`/ventas/${venta.id}`}>Abrir venta</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {esAdmin && reserva.estado === "activa" ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Cancelar o prorrogar</CardTitle>
            <CardDescription>
              El abono se maneja según la política del local.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-start gap-3">
            <CancelarReservaForm reservaId={reserva.id} />
            <ExtenderReservaForm reservaId={reserva.id} />
          </CardContent>
        </Card>
      ) : null}

      {reserva.estado !== "activa" && reserva.cancelada_en ? (
        <p className="text-text-muted text-xs">
          Cerrada el {formatDateTime(reserva.cancelada_en)}
        </p>
      ) : null}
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
