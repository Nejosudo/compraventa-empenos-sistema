import Link from "next/link";
import Image from "next/image";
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
  AjusteForm,
  PrecioForm,
} from "@/features/inventario/components/articulo-actions";
import { getArticuloDetalle } from "@/features/inventario/queries";
import { DocumentDownloadButton } from "@/features/storage/components/document-download-button";
import { DocumentUpload } from "@/features/storage/components/document-upload";
import { getDocumentosEntidad } from "@/features/storage/queries";
import { EntidadTimeline } from "@/components/trazabilidad/timeline";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatBytes } from "@/lib/format";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Artículo" };

const ESTADO_LABELS: Record<string, string> = {
  disponible: "Disponible",
  reservado: "Reservado",
  en_empeno: "En empeño",
  en_custodia: "En custodia",
  financiado: "Financiado",
  vendido_pendiente_entrega: "Vendido, sin entrega",
  entregado: "Entregado",
  devuelto: "Devuelto",
  adjudicado: "Adjudicado",
  en_reparacion: "En reparación",
  dado_de_baja: "Dado de baja",
};

export default async function ArticuloPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { articulo, categoria, vehiculo, movimientos, precios } =
    await getArticuloDetalle(id);

  if (!articulo) {
    notFound();
  }

  const esAdmin = ctx.app.rol === "administrador";
  const estado = "estado" in articulo ? articulo.estado : "disponible";
  const documentos = await getDocumentosEntidad("articulo", articulo.id);
  const fotos = documentos.filter((documento) =>
    documento.mime.startsWith("image/"),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={articulo.descripcion}
        description={`Código ${articulo.codigo_interno}`}
        actions={
          <div className="flex gap-2">
            <Button asChild variant="outline" className="h-10">
              <Link href="/inventario">Volver</Link>
            </Button>
            <Button asChild className="h-10">
              <Link href={`/inventario/${articulo.id}/editar`}>Editar</Link>
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <span className="border-border bg-surface-2 rounded-full border px-2 py-0.5 text-xs">
          {ESTADO_LABELS[estado] ?? estado}
        </span>
        <span className="text-text-muted text-xs">
          {categoria?.nombre ?? "Sin categoría"} · Ingreso:{" "}
          {formatBusinessDate(articulo.fecha_ingreso)}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Datos del artículo</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <Dato label="Marca" value={articulo.marca} />
            <Dato label="Modelo" value={articulo.modelo} />
            <Dato label="Línea" value={articulo.linea} />
            <Dato label="Año" value={articulo.anio ? String(articulo.anio) : null} />
            <Dato label="Serial" value={articulo.serial} />
            <Dato label="Placa" value={articulo.placa} />
            <Dato label="Color" value={articulo.color} />
            <Dato label="Ubicación" value={articulo.ubicacion} />
            <Dato label="Avalúo" value={formatCOP(articulo.valor_avaluo)} />
            <Dato label="Precio de venta" value={formatCOP(articulo.precio_venta)} />
            {esAdmin ? (
              <Dato
                label="Costo total"
                value="Pendiente de compras (0 en esta fase)"
              />
            ) : null}
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Estado y operación</CardTitle>
            <CardDescription>
              El estado cambia con las operaciones; aquí solo se consulta.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-text-muted">Propiedad: </span>
              {articulo.propiedad}
            </p>
            <p>
              <span className="text-text-muted">Condición: </span>
              {articulo.condicion}
            </p>
            {vehiculo ? (
              <div className="border-border mt-3 space-y-1 border-t pt-3 text-xs">
                <p>
                  <span className="text-text-muted">Vehículo: </span>
                  {vehiculo.tipo} · {vehiculo.placa}
                </p>
                <p>
                  <span className="text-text-muted">SOAT: </span>
                  {vehiculo.soat_vencimiento
                    ? formatBusinessDate(vehiculo.soat_vencimiento)
                    : "—"}
                </p>
                <p>
                  <span className="text-text-muted">Tecnomecánica: </span>
                  {vehiculo.tecnomecanica_vencimiento
                    ? formatBusinessDate(vehiculo.tecnomecanica_vencimiento)
                    : "—"}
                </p>
                {vehiculo.prenda ? (
                  <p className="text-danger font-medium">Tiene prenda</p>
                ) : null}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Fotos</CardTitle>
          <CardDescription>
            Imágenes del artículo en almacenamiento privado. Se comprimen a
            WebP al subirlas.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {fotos.length === 0 ? (
            <p className="text-text-muted text-sm">Sin fotos.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {fotos.map((foto) => (
                <figure
                  key={foto.id}
                  className="border-border bg-surface-2 overflow-hidden rounded-lg border"
                >
                  <Image
                    src={`/api/documentos/${foto.id}/descargar`}
                    alt={foto.nombre}
                    width={480}
                    height={320}
                    unoptimized
                    className="h-40 w-full object-cover"
                  />
                  <figcaption className="flex items-center justify-between gap-2 p-2">
                    <span className="text-text-muted truncate text-xs">
                      {foto.nombre} · {formatBytes(foto.tamano)}
                    </span>
                    <DocumentDownloadButton documentoId={foto.id} />
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          {esAdmin ? (
            <DocumentUpload
              entidadTipo="articulo"
              entidadId={articulo.id}
              soloImagen
              titulo="foto"
            />
          ) : null}
        </CardContent>
      </Card>

      {esAdmin ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Precio de venta</CardTitle>
              <CardDescription>
                Cada cambio queda en el historial y en auditoría.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PrecioForm articuloId={articulo.id} />
            </CardContent>
          </Card>
          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Ajuste de inventario</CardTitle>
              <CardDescription>
                Requiere motivo. No se puede ajustar una garantía como propia.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AjusteForm articuloId={articulo.id} />
            </CardContent>
          </Card>
        </div>
      ) : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Kárdex</CardTitle>
          <CardDescription>Movimientos de la unidad.</CardDescription>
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
                    <th className="pr-3 pb-2 font-medium">Estado</th>
                    <th className="pb-2 font-medium">Observación</th>
                  </tr>
                </thead>
                <tbody>
                  {movimientos.map((movimiento) => (
                    <tr key={movimiento.id} className="border-border border-b">
                      <td className="py-2 pr-3 text-xs">
                        {formatBusinessDate(movimiento.fecha_efectiva)}
                      </td>
                      <td className="py-2 pr-3">{movimiento.tipo}</td>
                      <td className="text-text-secondary py-2 pr-3 text-xs">
                        {movimiento.estado_anterior ?? "—"} →{" "}
                        {movimiento.estado_nuevo ?? "—"}
                      </td>
                      <td className="text-text-secondary py-2 text-xs">
                        {movimiento.observacion ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {esAdmin && precios.length > 0 ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Historial de precios</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-xs">
            {precios.map((precio) => (
              <p key={precio.id}>
                {formatDateTime(precio.vigente_desde)} ·{" "}
                {formatCOP(precio.precio)} · {precio.motivo ?? "Sin motivo"}
              </p>
            ))}
          </CardContent>
        </Card>
      ) : null}
      <EntidadTimeline entidadTipo="articulo" entidadId={articulo.id} />

    </div>
  );
}

function Dato({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div>
      <p className="text-text-muted text-xs">{label}</p>
      <p className="break-words">{value || "—"}</p>
    </div>
  );
}
