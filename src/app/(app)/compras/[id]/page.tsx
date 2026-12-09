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
  AnularCompraForm,
  InversionForm,
} from "@/features/compras/components/compra-actions";
import { ContratoOficialCard } from "@/features/contratos/components/contrato-oficial-card";
import { VerificarPagoCompraForm } from "@/features/compras/components/verificar-pago-form";
import { getCompraDetalle } from "@/features/compras/queries";
import { DocumentDownloadButton } from "@/features/storage/components/document-download-button";
import { DocumentUpload } from "@/features/storage/components/document-upload";
import { getDocumentosEntidad } from "@/features/storage/queries";
import { EntidadTimeline } from "@/components/trazabilidad/timeline";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatBytes } from "@/lib/format";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Compra" };

export default async function CompraPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { compra, cliente, articulo, inversiones } =
    await getCompraDetalle(id);

  if (!compra) {
    notFound();
  }

  const esAdmin = ctx.app.rol === "administrador";
  const documentos = await getDocumentosEntidad("compra", compra.id);
  const nombreVendedor = cliente
    ? (cliente.razon_social ??
      [cliente.nombres, cliente.apellidos].filter(Boolean).join(" "))
    : "—";
  const costoTotal =
    articulo && "costo_total_cache" in articulo
      ? Number(articulo.costo_total_cache)
      : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Compra ${compra.numero}`}
        description={`${compra.estado} · ${formatBusinessDate(compra.fecha_efectiva)}`}
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/compras">Volver</Link>
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Operación</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <Dato
              label="Vendedor"
              value={
                <Link
                  href={`/clientes/${cliente?.id}`}
                  className="text-info underline-offset-2 hover:underline"
                >
                  {nombreVendedor}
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
            <Dato label="Método de pago" value={compra.metodo_pago} />
            <Dato label="Referencia" value={compra.referencia} />
            <Dato
              label="Traspaso"
              value={
                compra.con_traspaso
                  ? `Con traspaso · ${formatCOP(compra.costo_traspaso)}`
                  : "Sin traspaso"
              }
            />
            <Dato
              label="Precio de compra"
              value={formatCOP(compra.precio_compra)}
            />
            {esAdmin ? (
              <Dato
                label="Costo total"
                value={
                  costoTotal === null ? "—" : formatCOP(costoTotal)
                }
              />
            ) : null}
            {compra.nota_traspaso ? (
              <div className="sm:col-span-2">
                <Dato label="Nota de traspaso" value={compra.nota_traspaso} />
              </div>
            ) : null}
            {compra.observaciones ? (
              <div className="sm:col-span-2">
                <Dato label="Observaciones" value={compra.observaciones} />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Estado</CardTitle>
            <CardDescription>
              La anulación revierte caja e inventario y conserva el registro.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              <span className="text-text-muted">Estado: </span>
              {compra.estado}
            </p>
            <p>
              <span className="text-text-muted">Registrada: </span>
              {formatDateTime(compra.created_at)}
            </p>
            {compra.anulado && compra.motivo_anulacion ? (
              <p className="text-danger">
                Motivo de anulación: {compra.motivo_anulacion}
              </p>
            ) : null}
            {esAdmin && compra.estado === "confirmada" ? (
              <AnularCompraForm compraId={compra.id} />
            ) : null}
          </CardContent>
        </Card>
      </div>

      <ContratoOficialCard
        tipo={compra.con_traspaso ? "COMPRA_CON" : "COMPRA_SIN"}
        entidadTipo="compra"
        entidadId={compra.id}
        descripcion="Genera el contrato de compra con o sin traspaso según la operación."
      />

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Pago y comprobante</CardTitle>
          <CardDescription>
            Los pagos no efectivos se verifican con comprobante o con una nota
            del administrador.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p>
              <span className="text-text-muted">Método: </span>
              <span className="capitalize">{compra.metodo_pago}</span>
            </p>
            <span
              className={`rounded-full border px-2 py-0.5 text-xs ${
                compra.estado_verificacion === "verificado"
                  ? "border-success-border bg-success-surface text-success"
                  : compra.estado_verificacion === "rechazado"
                    ? "border-danger-border bg-danger-surface text-danger"
                    : compra.estado_verificacion === "pendiente"
                      ? "border-warning-border bg-warning-surface text-warning"
                      : "border-border bg-surface-2 text-text-muted"
              }`}
            >
              {compra.estado_verificacion}
            </span>
          </div>

          {compra.nota_verificacion ? (
            <p className="text-text-muted text-xs">
              Nota de verificación: {compra.nota_verificacion}
            </p>
          ) : null}

          {compra.comprobante_documento_id ? (
            <div className="flex items-center gap-2">
              <span className="text-text-muted text-xs">
                Comprobante adjunto
              </span>
              <DocumentDownloadButton
                documentoId={compra.comprobante_documento_id}
              />
            </div>
          ) : null}

          {compra.metodo_pago !== "efectivo" && !compra.anulado ? (
            <details className="text-xs">
              <summary className="text-info cursor-pointer">
                {compra.comprobante_documento_id
                  ? "Reemplazar comprobante"
                  : "Adjuntar comprobante"}
              </summary>
              <div className="mt-2">
                <DocumentUpload
                  entidadTipo="pago_compra"
                  entidadId={compra.id}
                  titulo="comprobante"
                />
              </div>
            </details>
          ) : null}

          {esAdmin &&
          compra.metodo_pago !== "efectivo" &&
          !compra.anulado ? (
            <VerificarPagoCompraForm compraId={compra.id} />
          ) : null}
        </CardContent>
      </Card>

      {esAdmin ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Inversiones</CardTitle>
            <CardDescription>
              Suman al costo total. Si se pagan, generan egreso de caja.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {inversiones.length === 0 ? (
              <p className="text-text-muted text-sm">Sin inversiones.</p>
            ) : (
              <div className="space-y-2 text-sm">
                {inversiones.map((inversion) => (
                  <div
                    key={inversion.id}
                    className={`border-border flex flex-wrap items-center justify-between gap-2 border-b py-2 last:border-b-0 ${inversion.anulado ? "opacity-50" : ""}`}
                  >
                    <div>
                      <p className="font-medium">{inversion.descripcion}</p>
                      <p className="text-text-muted text-xs">
                        {inversion.tipo} · {formatBusinessDate(inversion.fecha_efectiva)}
                        {inversion.metodo_pago
                          ? ` · ${inversion.metodo_pago}`
                          : " · pendiente"}
                      </p>
                    </div>
                    <span className="money">{formatCOP(inversion.monto)}</span>
                  </div>
                ))}
              </div>
            )}
            {compra.estado === "confirmada" ? (
              <InversionForm compraId={compra.id} />
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Documentos</CardTitle>
          <CardDescription>
            Soportes privados de la compra. Solo el administrador los gestiona.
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
          {esAdmin ? (
            <DocumentUpload
              entidadTipo="compra"
              entidadId={compra.id}
              titulo="soporte"
            />
          ) : null}
        </CardContent>
      </Card>
      <EntidadTimeline entidadTipo="compra" entidadId={compra.id} />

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
