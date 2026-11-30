import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/feedback/states";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ConsecutivoRow,
  LocalSettingsForm,
  ParametroRow,
} from "@/features/configuracion/components/config-forms";
import { getConfiguracion } from "@/features/configuracion/queries";
import { DocumentDownloadButton } from "@/features/storage/components/document-download-button";
import { DocumentUpload } from "@/features/storage/components/document-upload";
import { getDocumentos } from "@/features/storage/queries";
import { requireAdminLocal } from "@/lib/auth/guards";
import { formatDateTime } from "@/lib/dates";
import { formatBytes } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Configuración" };

const GRUPOS = [
  {
    id: "operacion",
    label: "Operación",
    description: "Reglas del día a día: gracia y vencimientos.",
  },
  {
    id: "finanzas",
    label: "Finanzas",
    description: "Tasas, mora, redondeo y márgenes.",
  },
  {
    id: "documentos",
    label: "Documentos",
    description: "Prefijos y versión de plantillas.",
  },
  {
    id: "seguridad",
    label: "Seguridad",
    description: "Parámetros de acceso y protección.",
  },
] as const;

export default async function ConfiguracionPage() {
  const ctx = await requireAdminLocal();
  const localId = ctx.profile.local_id;

  if (!localId) {
    return (
      <div className="space-y-6">
        <PageHeader title="Configuración" />
        <ErrorState
          title="Sin local asignado"
          description="Tu perfil no tiene un local. Contacta al superadministrador."
        />
      </div>
    );
  }

  const { local, parametros, consecutivos, error } =
    await getConfiguracion(localId);
  const { documentos, error: documentosError } = await getDocumentos(localId);

  if (!local) {
    return (
      <div className="space-y-6">
        <PageHeader title="Configuración" />
        <ErrorState
          title="No se pudo cargar el local"
          description={error ?? "El local no existe o no tienes permiso."}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Configuración"
        description="Datos del local, parámetros operativos y numeración."
      />

      {error ? <ErrorState description={error} /> : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Datos del local</CardTitle>
          <CardDescription>
            Información que aparece en contratos y comprobantes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LocalSettingsForm local={local} />
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Documentos del local</CardTitle>
          <CardDescription>
            RUT, cámara de comercio, logo u otros soportes. Archivos privados
            con descarga firmada.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <DocumentUpload />

          {documentosError ? (
            <ErrorState description={documentosError} />
          ) : documentos.length === 0 ? (
            <p className="text-text-muted text-sm">
              Aún no hay documentos cargados.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-border text-text-muted border-b text-left text-xs">
                    <th className="pr-3 pb-2 font-medium">Documento</th>
                    <th className="pr-3 pb-2 font-medium">Tipo</th>
                    <th className="pr-3 pb-2 font-medium">Tamaño</th>
                    <th className="pr-3 pb-2 font-medium">Fecha</th>
                    <th className="pb-2 text-right font-medium">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {documentos.map((documento) => (
                    <tr
                      key={documento.id}
                      className="border-border border-b last:border-b-0"
                    >
                      <td className="py-2 pr-3 font-medium">
                        {documento.nombre}
                      </td>
                      <td className="text-text-secondary py-2 pr-3 text-xs">
                        {documento.mime}
                      </td>
                      <td className="text-text-secondary py-2 pr-3 text-xs">
                        {formatBytes(documento.tamano)}
                      </td>
                      <td className="text-text-secondary py-2 pr-3 text-xs">
                        {formatDateTime(documento.created_at)}
                      </td>
                      <td className="py-2 text-right">
                        <DocumentDownloadButton documentoId={documento.id} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Parámetros</CardTitle>
          <CardDescription>
            Tasas, mora, redondeo y preferencias. Los cambios quedan auditados.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {parametros.length === 0 ? (
            <p className="text-text-secondary text-sm">
              No hay parámetros configurados.
            </p>
          ) : (
            <div className="space-y-8">
              {GRUPOS.map((grupo) => {
                const items = parametros.filter(
                  (parametro) => parametro.grupo === grupo.id,
                );

                if (items.length === 0) {
                  return null;
                }

                return (
                  <section key={grupo.id} className="space-y-2">
                    <div>
                      <h3 className="text-sm font-semibold">{grupo.label}</h3>
                      <p className="text-text-muted text-xs">
                        {grupo.description}
                      </p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-border text-text-muted border-b text-left text-xs">
                            <th className="pr-3 pb-2 font-medium">Parámetro</th>
                            <th className="pr-3 pb-2 font-medium">Valor</th>
                            <th className="pb-2 text-right font-medium">
                              Tipo
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((parametro) => (
                            <ParametroRow
                              key={parametro.id}
                              parametro={parametro}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Consecutivos</CardTitle>
          <CardDescription>
            La numeración no puede retroceder. Cada año es una serie nueva.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {consecutivos.length === 0 ? (
            <p className="text-text-secondary text-sm">
              No hay consecutivos configurados.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-border text-text-muted border-b text-left text-xs">
                    <th className="pr-3 pb-2 font-medium">Tipo / año</th>
                    <th className="pr-3 pb-2 font-medium">Configuración</th>
                    <th className="pb-2 text-right font-medium">Siguiente</th>
                  </tr>
                </thead>
                <tbody>
                  {consecutivos.map((consecutivo) => (
                    <ConsecutivoRow
                      key={consecutivo.id}
                      consecutivo={consecutivo}
                      localId={local.id}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
