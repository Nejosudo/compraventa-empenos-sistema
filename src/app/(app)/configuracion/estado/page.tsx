import { CircleCheck, CircleX, TerminalSquare } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getFoundationStatus } from "@/features/foundation/queries";
import { getAppClaims } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { publicEnv } from "@/lib/env";
import { ROLE_LABELS } from "@/types/domain";

export const metadata = { title: "Estado del sistema" };

function StatusRow({
  label,
  value,
  ok,
}: {
  label: string;
  value: string;
  ok?: boolean;
}) {
  return (
    <div className="border-border flex items-start justify-between gap-4 border-b py-2.5 last:border-b-0">
      <span className="text-text-secondary text-sm">{label}</span>
      <span className="flex items-center gap-1.5 text-right text-sm font-medium">
        {ok === true ? (
          <CircleCheck className="text-success size-4" aria-hidden="true" />
        ) : ok === false ? (
          <CircleX className="text-danger size-4" aria-hidden="true" />
        ) : null}
        <span className="break-all">{value}</span>
      </span>
    </div>
  );
}

export default async function EstadoSistemaPage() {
  const user = await getAppClaims();
  const status = await getFoundationStatus();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Estado del sistema"
        description="Comprobaciones reales de entorno, sesión y esquema. Sin datos simulados."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Entorno</CardTitle>
            <CardDescription>
              Configuración pública del cliente.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StatusRow
              label="Supabase"
              value={
                status.supabaseConfigured ? "Configurado" : "Sin configurar"
              }
              ok={status.supabaseConfigured}
            />
            <StatusRow
              label="URL del proyecto"
              value={publicEnv.supabaseUrl || "No definida"}
              ok={Boolean(publicEnv.supabaseUrl)}
            />
            <StatusRow label="Sitio" value={publicEnv.siteUrl} />
            <StatusRow label="Zona horaria" value="America/Bogota" />
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Sesión verificada</CardTitle>
            <CardDescription>
              Datos derivados del JWT, no de la cookie sin validar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StatusRow label="Correo" value={user?.email ?? "Sin correo"} />
            <StatusRow
              label="Rol"
              value={user?.rol ? ROLE_LABELS[user.rol] : "Sin asignar"}
              ok={Boolean(user?.rol)}
            />
            <StatusRow
              label="Local"
              value={user?.localId ?? "Sin asignar"}
              ok={Boolean(user?.localId)}
            />
            <StatusRow
              label="Usuario"
              value={user?.userId ?? "No disponible"}
            />
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Esquema base</CardTitle>
            <CardDescription>
              La tabla <code>locales</code> es el indicador mínimo de F1.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StatusRow
              label="Esquema"
              value={status.schemaReady ? "Aplicado" : "Pendiente"}
              ok={status.schemaReady}
            />
            <StatusRow
              label="Locales"
              value={
                status.locales === null
                  ? "No consultable"
                  : String(status.locales)
              }
            />
            <StatusRow
              label="Código de error"
              value={status.schemaCode ?? "—"}
            />
            <StatusRow label="Comprobado" value={formatDateTime(new Date())} />
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Aplicar scripts SQL</CardTitle>
            <CardDescription>
              Todo cambio de base de datos vive en <code>.supabase_sql</code>.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-text-secondary space-y-3 text-sm">
            <div className="flex items-start gap-2">
              <TerminalSquare
                className="text-primary-500 mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <ol className="list-inside list-decimal space-y-1">
                <li>Abre el SQL Editor del proyecto en Supabase.</li>
                <li>
                  Ejecuta los archivos de <code>.supabase_sql</code> en orden
                  alfabético.
                </li>
                <li>
                  Vuelve a esta página y confirma que el esquema figura como
                  aplicado.
                </li>
              </ol>
            </div>
            <p className="border-info-border bg-info-surface text-info rounded-lg border p-3 text-xs">
              Los scripts deben ser idempotentes y quedar versionados. No se
              aplican cambios manuales fuera de la carpeta.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
