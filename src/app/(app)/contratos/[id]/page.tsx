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
  AnularContratoForm,
  BotonImprimirContrato,
  ReintentarContratoForm,
  SubirEvidenciaContratoForm,
} from "@/features/contratos/components/contrato-forms";
import { getContratoDetalle } from "@/features/contratos/queries";
import { requireProfile } from "@/lib/auth/guards";
import {
  dividirBloquesContrato,
  resolverTextoContrato,
  tituloContrato,
} from "@/lib/contratos/variables";
import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contrato" };

const ESTADO_LABELS: Record<string, string> = {
  generando: "Generando",
  emitido: "Emitido",
  anulado: "Anulado",
};

type Cuota = {
  numero?: number;
  fecha_vencimiento?: string;
  fecha?: string;
  monto?: number;
  acumulado?: number;
  capital?: number;
  interes?: number;
  cuota?: number;
  saldo_capital?: number;
};

type Pago = {
  monto?: number;
  metodo?: string;
  fecha?: string;
  referencia?: string;
};

export default async function ContratoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { detalle, error } = await getContratoDetalle(id);

  if (!detalle) {
    notFound();
  }

  const { contrato, documento, evidencia } = detalle;
  const snapshot = contrato.snapshot;
  const local = (snapshot.local ?? {}) as Record<string, unknown>;
  const cliente = (snapshot.cliente ?? {}) as Record<string, unknown>;
  const vehiculo = (snapshot.vehiculo ?? {}) as Record<string, unknown>;
  const cuotas = Array.isArray(snapshot.cuotas) ? (snapshot.cuotas as Cuota[]) : [];
  const pagos = Array.isArray(snapshot.pagos) ? (snapshot.pagos as Pago[]) : [];
  const esFinanciamiento = contrato.tipo === "FIN";
  const esAhorro = contrato.tipo === "AHO";
  const esActa =
    contrato.tipo === "ACTA_ENTREGA" || contrato.tipo === "ACTA_DEVOLUCION";
  const texto = resolverTextoContrato(contrato.contenido, snapshot);
  const bloques = dividirBloquesContrato(texto);
  const mostrarVehiculo =
    typeof vehiculo.placa === "string" && vehiculo.placa.length > 0;
  const fechaContrato =
    snapshot.contrato && typeof snapshot.contrato === "object"
      ? String((snapshot.contrato as Record<string, unknown>).fecha ?? "")
      : "";
  const fechaMostrar = fechaContrato || contrato.created_at;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${tituloContrato(contrato.tipo)} ${contrato.numero}`}
        description={`${ESTADO_LABELS[contrato.estado] ?? contrato.estado} · ${contrato.plantilla_nombre} v${contrato.plantilla_version}`}
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button asChild variant="outline" className="h-10">
              <Link href="/contratos">Volver</Link>
            </Button>
            {documento ? (
              <Button asChild variant="outline" className="h-10">
                <Link href={`/api/contratos/${contrato.id}/pdf`}>
                  Descargar PDF
                </Link>
              </Button>
            ) : null}
            {contrato.estado === "emitido" ? (
              <>
                <BotonImprimirContrato contratoId={contrato.id} />
                <BotonImprimirContrato contratoId={contrato.id} copia />
              </>
            ) : null}
          </div>
        }
      />

      {error ? <p className="text-danger text-sm">{error}</p> : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_340px] print:block">
        <article className="border-border bg-white text-black space-y-4 rounded-xl border p-6 text-sm shadow-sm print:border-0 print:p-0 print:shadow-none">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-300 pb-3">
            <div>
              <h2 className="text-lg font-semibold">
                {String(local.nombre ?? "Local")}
              </h2>
              <p className="text-xs text-neutral-600">
                {local.nit ? `NIT ${local.nit}` : ""}
                {local.direccion ? ` · ${local.direccion}` : ""}
                {local.telefono ? ` · ${local.telefono}` : ""}
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{tituloContrato(contrato.tipo)}</p>
              <p className="font-mono text-xs">{contrato.numero}</p>
              <p className="text-xs text-neutral-600">
                {formatBusinessDate(fechaMostrar)}
              </p>
            </div>
          </header>

          <div className="space-y-2 leading-6">
            {bloques.map((bloque, index) =>
              bloque.tipo === "titulo" ? (
                <h3 key={`b-${index}`} className="font-semibold uppercase">
                  {bloque.texto}
                </h3>
              ) : (
                <p key={`b-${index}`} className="text-justify">
                  {bloque.texto}
                </p>
              ),
            )}
          </div>

          {mostrarVehiculo ? (
            <section className="space-y-1">
              <h3 className="font-semibold uppercase">Datos del vehículo</h3>
              <p>
                Placa {String(vehiculo.placa)} · Marca{" "}
                {String(vehiculo.marca ?? "—")} · Línea{" "}
                {String(vehiculo.linea ?? "—")} · Modelo{" "}
                {String(vehiculo.modelo_anio ?? "—")} · Motor{" "}
                {String(vehiculo.motor ?? "—")} · Chasis{" "}
                {String(vehiculo.chasis ?? "—")}.
              </p>
            </section>
          ) : null}

          {esFinanciamiento && cuotas.length > 0 ? (
            <section className="space-y-1">
              <h3 className="font-semibold uppercase">Tabla de amortización</h3>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-neutral-400 text-left">
                    <th className="py-1">#</th>
                    <th className="py-1">Vence</th>
                    <th className="py-1 text-right">Cuota</th>
                    <th className="py-1 text-right">Capital</th>
                    <th className="py-1 text-right">Interés</th>
                    <th className="py-1 text-right">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {cuotas.map((cuota) => (
                    <tr
                      key={`cuota-${cuota.numero}`}
                      className="border-b border-neutral-200"
                    >
                      <td className="py-0.5">{cuota.numero}</td>
                      <td className="py-0.5">
                        {cuota.fecha_vencimiento
                          ? formatBusinessDate(cuota.fecha_vencimiento)
                          : "—"}
                      </td>
                      <td className="money py-0.5 text-right">
                        {formatCOP(cuota.cuota ?? 0)}
                      </td>
                      <td className="money py-0.5 text-right">
                        {formatCOP(cuota.capital ?? 0)}
                      </td>
                      <td className="money py-0.5 text-right">
                        {formatCOP(cuota.interes ?? 0)}
                      </td>
                      <td className="money py-0.5 text-right">
                        {formatCOP(cuota.saldo_capital ?? 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : null}

          {esAhorro && cuotas.length > 0 ? (
            <section className="space-y-1">
              <h3 className="font-semibold uppercase">Calendario de aportes</h3>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-neutral-400 text-left">
                    <th className="py-1">#</th>
                    <th className="py-1">Fecha</th>
                    <th className="py-1 text-right">Aporte</th>
                    <th className="py-1 text-right">Acumulado</th>
                  </tr>
                </thead>
                <tbody>
                  {cuotas.map((cuota) => (
                    <tr
                      key={`aporte-${cuota.numero}`}
                      className="border-b border-neutral-200"
                    >
                      <td className="py-0.5">{cuota.numero}</td>
                      <td className="py-0.5">
                        {cuota.fecha ? formatBusinessDate(cuota.fecha) : "—"}
                      </td>
                      <td className="money py-0.5 text-right">
                        {formatCOP(cuota.monto ?? 0)}
                      </td>
                      <td className="money py-0.5 text-right">
                        {formatCOP(cuota.acumulado ?? 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : null}

          {pagos.length > 0 ? (
            <section className="space-y-1">
              <h3 className="font-semibold uppercase">Pagos registrados</h3>
              <div className="space-y-0.5 text-xs">
                {pagos.map((pago, index) => (
                  <p key={`pago-${index}`}>
                    {pago.fecha ? formatBusinessDate(pago.fecha) : "—"} ·{" "}
                    {pago.metodo ?? "—"} · {formatCOP(pago.monto ?? 0)}
                  </p>
                ))}
              </div>
            </section>
          ) : null}

          <section className="grid gap-8 pt-12 text-xs sm:grid-cols-2">
            <div className="border-t border-neutral-400 pt-2">
              {esActa ? "Receptor" : "Firma del cliente"}
            </div>
            <div className="border-t border-neutral-400 pt-2">
              Firma del responsable del local
            </div>
          </section>

          <p className="text-xs text-neutral-500">
            Documento generado por el sistema. La validez legal definitiva
            requiere revisión de un abogado.
          </p>
        </article>

        <div className="space-y-4 print:hidden">
          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Metadatos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-xs">
              <p>Cliente: {String(cliente.nombre_completo ?? "—")}</p>
              <p>Documento: {String(cliente.documento ?? "—")}</p>
              <p>Valor: {formatCOP(contrato.valor)}</p>
              <p>
                Emitido:{" "}
                {contrato.generado_en
                  ? formatDateTime(contrato.generado_en)
                  : "—"}
              </p>
              <p>Impresiones: {contrato.impresiones}</p>
              <p className="break-all">
                Hash PDF: {contrato.hash ?? "—"}
              </p>
              <p className="break-all">
                Hash snapshot: {contrato.snapshot_hash}
              </p>
              {contrato.anulado && contrato.motivo_anulacion ? (
                <p className="text-danger">
                  Anulado: {contrato.motivo_anulacion}
                </p>
              ) : null}
            </CardContent>
          </Card>

          {contrato.estado === "generando" ? (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle>PDF pendiente</CardTitle>
                <CardDescription>
                  El contrato existe, pero el PDF no se ha generado.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ReintentarContratoForm contratoId={contrato.id} />
              </CardContent>
            </Card>
          ) : null}

          {contrato.estado === "emitido" ? (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle>Evidencia</CardTitle>
                <CardDescription>
                  Firma escaneada, huella o aceptación.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {evidencia ? (
                  <div className="space-y-1 text-xs">
                    <p>
                      {evidencia.nombre} ·{" "}
                      {formatBusinessDate(evidencia.created_at)}
                    </p>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/api/contratos/${contrato.id}/evidencia`}>
                        Descargar evidencia
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <p className="text-text-muted text-xs">Sin evidencia.</p>
                )}
                <SubirEvidenciaContratoForm contratoId={contrato.id} />
              </CardContent>
            </Card>
          ) : null}

          {ctx.app.rol === "administrador" &&
          contrato.estado === "emitido" &&
          !contrato.anulado ? (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle>Anulación</CardTitle>
                <CardDescription>
                  Conserva el original. Si la operación está activa, anúlala
                  primero.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AnularContratoForm contratoId={contrato.id} />
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
