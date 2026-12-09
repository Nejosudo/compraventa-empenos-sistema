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
  AnularVentaForm,
  DevolucionVentaForm,
  EntregaForm,
} from "@/features/ventas/components/venta-actions";
import { ContratoOficialCard } from "@/features/contratos/components/contrato-oficial-card";
import { VerificarPagoVentaForm } from "@/features/ventas/components/verificar-pago-form";
import { getVentaDetalle } from "@/features/ventas/queries";
import { DocumentDownloadButton } from "@/features/storage/components/document-download-button";
import { DocumentUpload } from "@/features/storage/components/document-upload";
import { getDocumentosEntidad } from "@/features/storage/queries";
import { EntidadTimeline } from "@/components/trazabilidad/timeline";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatBytes } from "@/lib/format";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Venta" };

export default async function VentaPage({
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
    venta,
    cliente,
    articulo,
    pagos,
    factura,
    entrega,
    devolucion,
    financiamientoActivo,
    ahorroAplicado,
  } = await getVentaDetalle(id);

  if (!venta) {
    notFound();
  }

  const esAdmin = ctx.app.rol === "administrador";
  const documentos = esAdmin
    ? await getDocumentosEntidad("venta", venta.id)
    : [];
  const nombreCliente = cliente
    ? (cliente.razon_social ??
      [cliente.nombres, cliente.apellidos].filter(Boolean).join(" "))
    : "—";
  const anulada =
    venta.estado === "anulada" || venta.estado === "devuelta";
  const devuelta = venta.estado === "devuelta";
  const pendienteEntrega =
    venta.estado_entrega === "pendiente" && !anulada;
  const bloqueoDevolucion = financiamientoActivo
    ? "La venta tiene un financiamiento vigente. Anúlalo o liquídalo antes de devolver."
    : ahorroAplicado
      ? "La venta tiene una aplicación de ahorro. Revierte primero el ahorro."
      : null;
  const pagosPendientes = pagos.some(
    (pago) =>
      !pago.anulado &&
      (pago.estado_verificacion === "pendiente" ||
        pago.estado_verificacion === "rechazado"),
  );

  const costo =
    "costo_total_snapshot" in venta
      ? Number(venta.costo_total_snapshot)
      : null;
  const utilidad =
    "utilidad_snapshot" in venta ? Number(venta.utilidad_snapshot) : null;
  const margen =
    "margen_snapshot" in venta && venta.margen_snapshot !== null
      ? Number(venta.margen_snapshot)
      : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Venta ${venta.numero}`}
        description={`${venta.estado === "devuelta" ? "Devuelta" : venta.estado} · ${formatBusinessDate(venta.fecha_efectiva)}`}
        actions={
          <div className="flex gap-2">
            <Button asChild variant="outline" className="h-10">
              <Link href="/ventas">Volver</Link>
            </Button>
            {factura ? (
              <Button asChild className="h-10">
                <Link href={`/ventas/${venta.id}/factura`}>Factura</Link>
              </Button>
            ) : null}
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Operación</CardTitle>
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
            <Dato label="Método principal" value={venta.metodo_pago_principal} />
            <Dato
              label="Traspaso"
              value={
                "con_traspaso" in venta && venta.con_traspaso
                  ? "Con traspaso"
                  : "Sin traspaso"
              }
            />
            <Dato
              label="Entrega"
              value={
                venta.estado_entrega === "entregada"
                  ? `Entregada ${venta.fecha_entrega ? formatDateTime(venta.fecha_entrega) : ""}`
                  : venta.estado_entrega === "anulada" && devuelta
                    ? "Anulada por devolución"
                    : venta.estado_entrega
              }
            />
            <Dato label="Precio" value={formatCOP(venta.precio_venta)} />
            <Dato label="Descuento" value={formatCOP(venta.descuento)} />
            <Dato label="Impuestos" value={formatCOP(venta.impuestos)} />
            <Dato label="Total" value={formatCOP(venta.total)} />
            {venta.observaciones ? (
              <div className="sm:col-span-2">
                <Dato label="Observaciones" value={venta.observaciones} />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Pagos</CardTitle>
            <CardDescription>
              {devuelta
                ? "Pagos revertidos por la devolución."
                : "La suma de pagos debe igualar el total de la venta."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {pagos.map((pago) => (
              <div
                key={pago.id}
                className={`border-border space-y-2 border-b py-3 last:border-b-0 ${pago.anulado ? "opacity-50" : ""}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium capitalize">
                      {pago.metodo_pago}
                    </p>
                    <p className="text-text-muted text-xs">
                      {pago.referencia ?? "Sin referencia"} ·{" "}
                      {formatBusinessDate(pago.fecha_efectiva)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`money ${pago.anulado ? "line-through" : ""}`}>
                      {formatCOP(pago.monto)}
                    </span>
                    {pago.anulado ? (
                      <span className="border-danger-border bg-danger-surface text-danger rounded-full border px-2 py-0.5 text-xs">
                        Anulado
                      </span>
                    ) : (
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs ${
                          pago.estado_verificacion === "verificado"
                            ? "border-success-border bg-success-surface text-success"
                            : pago.estado_verificacion === "rechazado"
                              ? "border-danger-border bg-danger-surface text-danger"
                              : pago.estado_verificacion === "pendiente"
                                ? "border-warning-border bg-warning-surface text-warning"
                                : "border-border bg-surface-2 text-text-muted"
                        }`}
                      >
                        {pago.estado_verificacion}
                      </span>
                    )}
                  </div>
                </div>

                {pago.nota_verificacion ? (
                  <p className="text-text-muted text-xs">
                    Nota de verificación: {pago.nota_verificacion}
                  </p>
                ) : null}

                {pago.comprobante_documento_id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-text-muted text-xs">
                      Comprobante adjunto
                    </span>
                    <DocumentDownloadButton
                      documentoId={pago.comprobante_documento_id}
                    />
                  </div>
                ) : null}

                {!pago.anulado && pago.metodo_pago !== "efectivo" ? (
                  <details className="text-xs">
                    <summary className="text-info cursor-pointer">
                      {pago.comprobante_documento_id
                        ? "Reemplazar comprobante"
                        : "Adjuntar comprobante"}
                    </summary>
                    <div className="mt-2">
                      <DocumentUpload
                        entidadTipo="pago_venta"
                        entidadId={pago.id}
                        titulo="comprobante"
                      />
                    </div>
                  </details>
                ) : null}

                {esAdmin &&
                !pago.anulado &&
                pago.metodo_pago !== "efectivo" ? (
                  <VerificarPagoVentaForm pagoId={pago.id} />
                ) : null}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {esAdmin && !anulada && costo !== null && utilidad !== null ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Rentabilidad</CardTitle>
            <CardDescription>
              Valores congelados al confirmar la venta.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-3">
            <Dato label="Costo total" value={formatCOP(costo)} />
            <Dato
              label="Utilidad"
              value={
                <span className={utilidad < 0 ? "text-danger" : "text-success"}>
                  {formatCOP(utilidad)}
                </span>
              }
            />
            <Dato
              label="Margen"
              value={margen === null ? "—" : `${(margen * 100).toFixed(1)}%`}
            />
          </CardContent>
        </Card>
      ) : null}

      {pendienteEntrega ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Entrega</CardTitle>
            <CardDescription>
              La venta está pagada pero el artículo sigue en el local hasta el
              acta.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {pagosPendientes ? (
              <div className="border-warning-border bg-warning-surface rounded-xl border p-3 text-sm text-warning">
                Hay pagos no efectivos pendientes o rechazados. La entrega se
                habilita cuando el administrador los verifique.
              </div>
            ) : (
              <EntregaForm ventaId={venta.id} />
            )}
          </CardContent>
        </Card>
      ) : null}

      {venta.estado_entrega === "entregada" ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Acta de entrega</CardTitle>
            <CardDescription>
              {entrega
                ? `${entrega.receptor_nombre} · ${formatDateTime(entrega.fecha)}`
                : "Entrega registrada."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href={`/ventas/${venta.id}/acta`}>Ver acta</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {entrega ? (
        <ContratoOficialCard
          tipo="ACTA_ENTREGA"
          entidadTipo="entrega"
          entidadId={entrega.id}
          descripcion="Genera el acta oficial de entrega con evidencia y firmas."
        />
      ) : null}

      {!anulada ? (
        <ContratoOficialCard
          tipo={venta.con_traspaso ? "VENTA_CON" : "VENTA_SIN"}
          entidadTipo="venta"
          entidadId={venta.id}
          descripcion="Genera el contrato de venta con o sin traspaso según la operación."
        />
      ) : null}

      {devuelta && devolucion ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Devolución {devolucion.numero}</CardTitle>
            <CardDescription>
              {formatBusinessDate(devolucion.fecha_efectiva)} · Reembolso{" "}
              {formatCOP(devolucion.monto_reembolso)} · Artículo{" "}
              {devolucion.estado_articulo === "en_reparacion"
                ? "en reparación"
                : "disponible"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href={`/devoluciones/${devolucion.id}`}>Ver acta</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {esAdmin && venta.estado_entrega === "entregada" && !anulada ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Devolución</CardTitle>
            <CardDescription>
              Recibe el artículo, revierte pagos, anula la factura y actualiza el
              inventario. Solo para ventas entregadas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {bloqueoDevolucion ? (
              <div className="border-warning-border bg-warning-surface rounded-xl border p-3 text-sm text-warning">
                {bloqueoDevolucion}
              </div>
            ) : (
              <DevolucionVentaForm ventaId={venta.id} />
            )}
          </CardContent>
        </Card>
      ) : null}

      {esAdmin && pendienteEntrega ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Anulación</CardTitle>
            <CardDescription>
              Revierte pagos, caja, factura e inventario. No aplica a ventas
              entregadas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AnularVentaForm ventaId={venta.id} />
          </CardContent>
        </Card>
      ) : null}

      {esAdmin ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Documentos</CardTitle>
            <CardDescription>
              Soportes privados de la venta. Solo el administrador los gestiona.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {documentos.length === 0 ? (
              <p className="text-text-muted text-sm">Sin documentos.</p>
            ) : (
              <ul className="space-y-2">
                {documentos.map((documento) => (
                  <li
                    key={documento.id}
                    className="border-border flex flex-wrap items-center justify-between gap-2 border-b py-2 text-sm last:border-b-0"
                  >
                    <div>
                      <p className="font-medium">{documento.nombre}</p>
                      <p className="text-text-muted text-xs">
                        {formatBytes(documento.tamano)} ·{" "}
                        {formatDateTime(documento.created_at)}
                      </p>
                    </div>
                    <DocumentDownloadButton documentoId={documento.id} />
                  </li>
                ))}
              </ul>
            )}
            <DocumentUpload
              entidadTipo="venta"
              entidadId={venta.id}
              titulo="soporte"
            />
          </CardContent>
        </Card>
      ) : null}
      <EntidadTimeline entidadTipo="venta" entidadId={venta.id} />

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
