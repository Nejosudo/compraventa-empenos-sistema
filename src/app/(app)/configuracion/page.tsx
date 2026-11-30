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
import { requireAdminLocal } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Configuración" };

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
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-border text-text-muted border-b text-left text-xs">
                    <th className="pr-3 pb-2 font-medium">Clave</th>
                    <th className="pr-3 pb-2 font-medium">Valor</th>
                    <th className="pb-2 text-right font-medium">Descripción</th>
                  </tr>
                </thead>
                <tbody>
                  {parametros.map((parametro) => (
                    <ParametroRow key={parametro.id} parametro={parametro} />
                  ))}
                </tbody>
              </table>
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
