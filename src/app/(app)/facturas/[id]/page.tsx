import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  BotonGenerarPdfFactura,
  BotonImprimirFactura,
} from "@/features/facturas/components/factura-forms";
import { getFacturaDetalle } from "@/features/facturas/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Factura" };

type ItemPdf = {
  descripcion?: string;
  cantidad?: number;
  valor_unitario?: number;
  total?: number;
};

function objeto(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function texto(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function dinero(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  const numero = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numero) ? formatCOP(numero) : "—";
}

function fecha(value: unknown): string {
  if (typeof value !== "string" || value.length < 10) return "—";
  return formatBusinessDate(value);
}

export default async function FacturaDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { detalle, error } = await getFacturaDetalle(id);

  if (error || !detalle) {
    notFound();
  }

  const { factura, documento, local, cliente, clienteNombre, venta: ventaDb, items } =
    detalle;
  const snapshot = detalle.snapshot;
  const documentoSnapshot = objeto(snapshot.documento);
  const venta = objeto(snapshot.venta);
  const operacion = objeto(snapshot.operacion);
  const pago = objeto(snapshot.pago);
  const aplicado = objeto(pago.aplicado);
  const saldo = objeto(pago.saldo);
  const anulacion = objeto(snapshot.anulacion);
  const esFactura = factura.tipo === "venta";
  const anulada = factura.estado === "anulada";
  const etiqueta = esFactura ? "Factura" : "Recibo";
  const itemsSnapshot = Array.isArray(snapshot.items)
    ? (snapshot.items as ItemPdf[])
    : (items as ItemPdf[]);
  const pagos = Array.isArray(snapshot.pagos)
    ? (snapshot.pagos as Record<string, unknown>[])
    : [];

  const operacionHref =
    esFactura && factura.venta_id
      ? `/ventas/${factura.venta_id}`
      : operacion.id
        ? operacion.tipo === "empeno"
          ? `/empenos/${String(operacion.id)}`
          : operacion.tipo === "financiamiento"
            ? `/financiamientos/${String(operacion.id)}`
            : operacion.tipo === "ahorro"
              ? `/ahorros/${String(operacion.id)}`
              : null
        : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${etiqueta} ${factura.numero}`}
        description={`${factura.estado === "anulada" ? "Anulada" : "Emitida"} · ${formatBusinessDate(factura.fecha_efectiva)}`}
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button asChild variant="outline" className="h-10">
              <Link href="/facturas">Volver</Link>
            </Button>
            {documento ? (
              <Button asChild variant="outline" className="h-10">
                <Link href={`/api/facturas/${factura.id}/pdf`}>
                  Descargar PDF
                </Link>
              </Button>
            ) : (
              <BotonGenerarPdfFactura facturaId={factura.id} />
            )}
            {documento ? (
              <>
                <BotonImprimirFactura facturaId={factura.id} />
                <BotonImprimirFactura facturaId={factura.id} copia />
              </>
            ) : null}
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px] print:block">
        <article className="border-border space-y-5 rounded-xl border bg-white p-6 text-sm text-black shadow-sm print:border-0 print:p-0 print:shadow-none">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-300 pb-3">
            <div>
              <h2 className="text-lg font-semibold">
                {local?.nombre ?? "Local"}
              </h2>
              <p className="text-xs text-neutral-600">
                {local?.nit ? `NIT ${local.nit}` : ""}
                {local?.direccion ? ` · ${local.direccion}` : ""}
                {local?.telefono ? ` · ${local.telefono}` : ""}
              </p>
              <p className="text-xs text-neutral-600">
                {local?.ciudad ? local.ciudad : ""}
                {local?.email ? ` · ${local.email}` : ""}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-neutral-600">{etiqueta}</p>
              <p className="font-mono text-sm font-semibold">
                {factura.numero}
              </p>
              <p className="text-xs text-neutral-600">
                {formatBusinessDate(factura.fecha_efectiva)}
              </p>
            </div>
          </header>

          {anulada ? (
            <p className="border-2 border-black py-1 text-center text-sm font-bold tracking-[0.3em]">
              {esFactura ? "ANULADA" : "ANULADO"}
            </p>
          ) : null}

          <section className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-text-muted text-xs">Cliente</p>
              <p>{clienteNombre}</p>
              <p className="text-xs">
                {cliente?.documento ? `Documento ${cliente.documento}` : "—"}
              </p>
            </div>
            <div>
              <p className="text-text-muted text-xs">
                {esFactura ? "Venta" : "Operación"}
              </p>
              <p>
                {esFactura
                  ? texto(venta.numero ?? ventaDb?.numero)
                  : texto(operacion.numero)}
              </p>
              <p className="text-xs">
                {esFactura
                  ? `${texto(venta.estado ?? ventaDb?.estado)} · ${texto(
                      venta.metodo_pago ?? ventaDb?.metodo_pago_principal,
                    )}`
                  : `${texto(operacion.tipo)} · ${texto(pago.metodo)}`}
              </p>
            </div>
          </section>

          {esFactura ? (
            <>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-300 text-left text-xs">
                    <th className="py-2 pr-2 font-medium">Descripción</th>
                    <th className="py-2 pr-2 text-right font-medium">Cant.</th>
                    <th className="py-2 pr-2 text-right font-medium">Valor</th>
                    <th className="py-2 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {itemsSnapshot.map((item, index) => (
                    <tr
                      key={`item-${index}`}
                      className="border-b border-neutral-200"
                    >
                      <td className="py-2 pr-2">{texto(item.descripcion)}</td>
                      <td className="py-2 pr-2 text-right">
                        {texto(item.cantidad ?? 1)}
                      </td>
                      <td className="py-2 pr-2 text-right">
                        {dinero(item.valor_unitario)}
                      </td>
                      <td className="py-2 text-right">
                        {dinero(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <section className="ml-auto w-full max-w-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-text-muted">Subtotal</span>
                  <span>
                    {dinero(
                      Number(documentoSnapshot.subtotal ?? venta.precio ?? 0) +
                        Number(
                          documentoSnapshot.descuento ?? venta.descuento ?? 0,
                        ),
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Descuento</span>
                  <span>
                    {dinero(documentoSnapshot.descuento ?? venta.descuento)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Impuestos</span>
                  <span>
                    {dinero(documentoSnapshot.impuestos ?? venta.impuestos)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-neutral-300 pt-1 font-semibold">
                  <span>Total</span>
                  <span>{dinero(documentoSnapshot.total ?? venta.total)}</span>
                </div>
              </section>

              {pagos.length > 0 ? (
                <section className="space-y-1">
                  <h3 className="text-xs font-semibold">Pagos</h3>
                  {pagos.map((item, index) => (
                    <p key={`pago-${index}`} className="text-xs">
                      {fecha(item.fecha)} · {texto(item.metodo)} ·{" "}
                      {dinero(item.monto)}
                    </p>
                  ))}
                </section>
              ) : null}
            </>
          ) : (
            <>
              <section className="grid gap-3 sm:grid-cols-3">
                <div>
                  <p className="text-text-muted text-xs">Concepto</p>
                  <p>{texto(pago.concepto)}</p>
                </div>
                <div>
                  <p className="text-text-muted text-xs">Fecha del pago</p>
                  <p>{fecha(pago.fecha)}</p>
                </div>
                <div>
                  <p className="text-text-muted text-xs">Referencia</p>
                  <p>{texto(pago.referencia)}</p>
                </div>
              </section>

              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-neutral-200">
                    <td className="py-2">Monto del pago</td>
                    <td className="py-2 text-right">{dinero(pago.monto)}</td>
                  </tr>
                  {Object.entries(aplicado).map(([clave, valor]) => (
                    <tr key={clave} className="border-b border-neutral-200">
                      <td className="py-2">Aplicado a {clave}</td>
                      <td className="py-2 text-right">{dinero(valor)}</td>
                    </tr>
                  ))}
                  <tr className="border-b border-neutral-200">
                    <td className="py-2">Total del pago</td>
                    <td className="py-2 text-right">
                      {dinero(
                        pago.concepto === "retiro"
                          ? pago.neto_pagado
                          : pago.monto,
                      )}
                    </td>
                  </tr>
                  {Object.entries(saldo).map(([clave, valor]) => (
                    <tr key={`saldo-${clave}`}>
                      <td className="py-2">Saldo {clave}</td>
                      <td className="py-2 text-right">{dinero(valor)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {anulada ? (
            <p className="text-xs">
              Motivo de anulación:{" "}
              {texto(factura.motivo_anulacion ?? anulacion.motivo)}
            </p>
          ) : null}

          <footer className="border-t border-neutral-300 pt-3 text-xs text-neutral-600">
            Documento interno generado por el sistema. No tiene validez
            electrónica DIAN.
          </footer>
        </article>

        <aside className="space-y-4 print:hidden">
          <div className="border-border bg-card space-y-2 rounded-xl border p-4 text-sm">
            <h2 className="font-semibold">Documento</h2>
            <p className="text-text-muted text-xs">
              Estado: {factura.estado === "anulada" ? "Anulada" : "Emitida"}
            </p>
            <p className="text-text-muted text-xs">
              Impresiones: {factura.impresiones}
            </p>
            <p className="text-text-muted text-xs">
              Snapshot: {factura.snapshot_hash ? "sí" : "pendiente"}
            </p>
            <p className="text-text-muted text-xs">
              PDF: {factura.pdf_hash ? "sí" : "pendiente"}
            </p>
            {factura.snapshot_hash ? (
              <p className="break-all font-mono text-[10px] text-neutral-500">
                {factura.snapshot_hash}
              </p>
            ) : null}
            {factura.pdf_hash ? (
              <p className="break-all font-mono text-[10px] text-neutral-500">
                {factura.pdf_hash}
              </p>
            ) : null}
            {operacionHref ? (
              <Button asChild variant="outline" className="h-9 w-full">
                <Link href={operacionHref}>
                  {esFactura ? "Ver venta" : "Ver operación"}
                </Link>
              </Button>
            ) : null}
            {documento ? (
              <BotonGenerarPdfFactura
                facturaId={factura.id}
                forzar
                label="Reintentar PDF"
              />
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
