import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BotonImprimir } from "@/features/inventario/components/boton-imprimir";
import { getEmpenoDetalle } from "@/features/empenos/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatCOP } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contrato de empeño" };

export default async function ContratoEmpenoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { empeno, cliente, articulo, plan } = await getEmpenoDetalle(id);

  if (!empeno) {
    notFound();
  }

  const supabase = await createClient();
  const { data: local } = await supabase
    .from("locales")
    .select("nombre, nit, direccion, telefono")
    .eq("id", empeno.local_id)
    .maybeSingle();

  const nombreCliente = cliente
    ? (cliente.razon_social ??
      [cliente.nombres, cliente.apellidos].filter(Boolean).join(" "))
    : "—";

  return (
    <div className="mx-auto max-w-3xl space-y-6 print:max-w-none">
      <PageHeader
        title="Contrato de empeño"
        description={`${empeno.numero} · ${formatBusinessDate(empeno.fecha_inicio)}`}
        actions={
          <div className="flex gap-2 print:hidden">
            <Button asChild variant="outline" className="h-10">
              <Link href={`/empenos/${empeno.id}`}>Volver</Link>
            </Button>
            <BotonImprimir />
          </div>
        }
      />

      <article className="border-border space-y-6 rounded-xl border p-6 text-sm print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">{local?.nombre ?? "Local"}</h2>
            <p className="text-text-muted text-xs">
              {local?.nit ? `NIT ${local.nit}` : ""}
              {local?.direccion ? ` · ${local.direccion}` : ""}
              {local?.telefono ? ` · ${local.telefono}` : ""}
            </p>
          </div>
          <div className="text-right">
            <p className="font-semibold">Contrato de empeño</p>
            <p className="font-mono text-xs">{empeno.numero}</p>
            <p className="text-text-muted text-xs">
              {formatBusinessDate(empeno.fecha_inicio)}
            </p>
          </div>
        </header>

        <section className="space-y-2">
          <h3 className="font-semibold">Comparecientes</h3>
          <p>
            <span className="text-text-muted">Cliente: </span>
            {nombreCliente} · Documento {cliente?.documento ?? "—"}
          </p>
          <p>
            <span className="text-text-muted">Artículo en garantía: </span>
            {articulo?.codigo_interno} · {articulo?.descripcion}
            {articulo?.serial ? ` · Serial ${articulo.serial}` : ""}
            {articulo?.placa ? ` · Placa ${articulo.placa}` : ""}
          </p>
          <p>
            <span className="text-text-muted">Avalúo: </span>
            {formatCOP(empeno.valor_avaluo)}
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-semibold">Condiciones</h3>
          <p>
            Monto prestado: <strong>{formatCOP(empeno.monto_prestado)}</strong>
          </p>
          <p>
            Tasa de interés mensual: <strong>{empeno.tasa_interes_mensual}%</strong>
            {" "}· Base: {empeno.base_calculo} · Días de gracia:{" "}
            {empeno.dias_gracia}
          </p>
          <p>
            Mora mensual: <strong>{empeno.tasa_mora_mensual}%</strong> ·
            Cargo administrativo: {formatCOP(empeno.cargo_admin)}
          </p>
          <p>
            Plazo: <strong>{empeno.plazo_dias} días</strong> · Vencimiento:{" "}
            <strong>{formatBusinessDate(empeno.fecha_vencimiento)}</strong>
          </p>
          {plan ? (
            <p className="text-text-muted text-xs">
              Plan: {plan.nombre} versión {plan.version}
            </p>
          ) : null}
        </section>

        <section className="space-y-2 leading-6">
          <h3 className="font-semibold">Cláusulas básicas</h3>
          <p>
            El cliente entrega el artículo descrito en calidad de garantía y
            recibe el monto indicado. Se obliga a pagar capital, intereses,
            mora y cargos conforme a las condiciones anteriores.
          </p>
          <p>
            El artículo permanece en custodia del local. Si el cliente no paga
            ni recupera dentro del plazo y la ventana de recuperación, el local
            podrá adjudicarlo conforme al procedimiento interno y la
            autorización correspondiente.
          </p>
          <p>
            Este contrato es un documento básico imprimible. Las plantillas
            legales definitivas se incorporarán en una fase posterior.
          </p>
        </section>

        <section className="grid gap-8 pt-12 text-xs sm:grid-cols-2">
          <div className="border-border border-t pt-2">
            Firma del cliente
          </div>
          <div className="border-border border-t pt-2">
            Firma del responsable del local
          </div>
        </section>

        <p className="text-text-muted text-xs">
          Aceptado en el sistema:{" "}
          {empeno.aceptado_en ? formatDateTime(empeno.aceptado_en) : "—"}
        </p>
      </article>
    </div>
  );
}
