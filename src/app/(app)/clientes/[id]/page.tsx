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
  AutorizacionForm,
  ContactoForm,
  NotaForm,
} from "@/features/clientes/components/client-actions";
import { getClienteDetalle } from "@/features/clientes/queries";
import { DocumentDownloadButton } from "@/features/storage/components/document-download-button";
import { DocumentUpload } from "@/features/storage/components/document-upload";
import { getDocumentosEntidad } from "@/features/storage/queries";
import { EntidadTimeline } from "@/components/trazabilidad/timeline";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatBytes } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cliente" };

const ESTADO_STYLES: Record<string, string> = {
  activo: "border-success-border bg-success-surface text-success",
  inactivo: "border-neutral-border bg-neutral-surface text-neutral",
  bloqueado: "border-danger-border bg-danger-surface text-danger",
};

export default async function ClientePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ existente?: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const query = await searchParams;
  const { cliente, contactos, notas, autorizaciones } =
    await getClienteDetalle(id);

  if (!cliente) {
    notFound();
  }

  const esAdmin = ctx.app.rol === "administrador";
  const documentos = esAdmin
    ? await getDocumentosEntidad("cliente", cliente.id)
    : [];
  const nombre =
    cliente.razon_social ??
    [cliente.nombres, cliente.apellidos].filter(Boolean).join(" ");

  return (
    <div className="space-y-6">
      <PageHeader
        title={nombre || "Cliente"}
        description={`${cliente.tipo_documento} ${cliente.documento}`}
        actions={
          <div className="flex gap-2">
            <Button asChild variant="outline" className="h-10">
              <Link href="/clientes">Volver</Link>
            </Button>
            <Button asChild className="h-10">
              <Link href={`/clientes/${cliente.id}/editar`}>Editar</Link>
            </Button>
          </div>
        }
      />

      {query.existente ? (
        <div className="border-warning-border bg-warning-surface rounded-xl border p-4 text-sm text-warning">
          Ya existía un cliente con ese documento. Te mostramos su ficha.
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${ESTADO_STYLES[cliente.estado] ?? ESTADO_STYLES.inactivo}`}
        >
          {cliente.estado}
        </span>
        <span className="text-text-muted text-xs capitalize">
          {cliente.tipo_cliente}
        </span>
        <span className="text-text-muted text-xs">
          Alta: {formatBusinessDate(cliente.created_at)}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Datos del cliente</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <Dato label="Teléfono" value={cliente.telefono} />
            <Dato label="Teléfono alterno" value={cliente.telefono_alt} />
            <Dato label="Correo" value={cliente.email} />
            <Dato
              label="Nacimiento"
              value={
                cliente.fecha_nacimiento
                  ? formatBusinessDate(cliente.fecha_nacimiento)
                  : null
              }
            />
            <Dato label="Dirección" value={cliente.direccion} />
            <Dato label="Ciudad" value={cliente.ciudad} />
            <Dato label="Departamento" value={cliente.departamento} />
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Autorización de datos</CardTitle>
            <CardDescription>
              {cliente.autorizacion_datos
                ? `Autorizada${cliente.fecha_autorizacion ? ` el ${formatDateTime(cliente.fecha_autorizacion)}` : ""}`
                : "Sin autorización registrada."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {autorizaciones.length > 0 ? (
              <ul className="space-y-1 text-xs text-text-secondary">
                {autorizaciones.map((autorizacion) => (
                  <li key={autorizacion.id}>
                    {autorizacion.version_politica} · {autorizacion.medio} ·{" "}
                    {formatDateTime(autorizacion.autorizado_en)}
                  </li>
                ))}
              </ul>
            ) : null}
            <AutorizacionForm clienteId={cliente.id} />
          </CardContent>
        </Card>
      </div>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Documentos</CardTitle>
          <CardDescription>
            Cédula, RUT u otros soportes privados. Solo el administrador los ve.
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
              entidadTipo="cliente"
              entidadId={cliente.id}
              titulo="documento"
            />
          ) : null}
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Contactos</CardTitle>
          <CardDescription>
            Personas de referencia para ubicar al cliente.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {contactos.length === 0 ? (
            <p className="text-text-muted text-sm">Sin contactos.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-border text-text-muted border-b text-left text-xs">
                    <th className="pr-3 pb-2 font-medium">Nombre</th>
                    <th className="pr-3 pb-2 font-medium">Parentesco</th>
                    <th className="pr-3 pb-2 font-medium">Teléfono</th>
                    <th className="pb-2 font-medium">Principal</th>
                  </tr>
                </thead>
                <tbody>
                  {contactos.map((contacto) => (
                    <tr key={contacto.id} className="border-border border-b">
                      <td className="py-2 pr-3 font-medium">{contacto.nombre}</td>
                      <td className="text-text-secondary py-2 pr-3">
                        {contacto.parentesco ?? "—"}
                      </td>
                      <td className="text-text-secondary py-2 pr-3">
                        {contacto.telefono ?? "—"}
                      </td>
                      <td className="py-2">
                        {contacto.es_principal ? "Sí" : "No"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <ContactoForm clienteId={cliente.id} />
        </CardContent>
      </Card>

      {esAdmin ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Notas internas</CardTitle>
            <CardDescription>
              Solo visibles para administradores. No se editan; se agrega otra.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {notas.length === 0 ? (
              <p className="text-text-muted text-sm">Sin notas.</p>
            ) : (
              <ul className="space-y-2">
                {notas.map((nota) => (
                  <li
                    key={nota.id}
                    className="border-border bg-surface-2 rounded-lg border p-3 text-sm"
                  >
                    <p className="whitespace-pre-line">{nota.nota}</p>
                    <p className="text-text-muted mt-1 text-xs">
                      {nota.etiqueta ? `${nota.etiqueta} · ` : ""}
                      {formatDateTime(nota.created_at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <NotaForm clienteId={cliente.id} />
          </CardContent>
        </Card>
      ) : null}
      <EntidadTimeline entidadTipo="cliente" entidadId={cliente.id} />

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
