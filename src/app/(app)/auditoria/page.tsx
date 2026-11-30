import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/pagination";
import { EmptyState, ErrorState } from "@/components/feedback/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAuditoria } from "@/features/auditoria/queries";
import { requireAuditAccess } from "@/lib/auth/guards";
import { formatDateTime } from "@/lib/dates";
import { getLocalesMap, getLocalesOptions } from "@/lib/queries/locales";

export const dynamic = "force-dynamic";
export const metadata = { title: "Auditoría" };

const ACCIONES = [
  "insert",
  "update",
  "delete",
  "anulacion",
  "login",
  "logout",
  "download",
  "export",
  "import",
  "print",
  "view",
  "job",
] as const;

const ACCION_LABELS: Record<(typeof ACCIONES)[number], string> = {
  insert: "Creación",
  update: "Actualización",
  delete: "Eliminación",
  anulacion: "Anulación",
  login: "Inicio de sesión",
  logout: "Cierre de sesión",
  download: "Descarga",
  export: "Exportación",
  import: "Importación",
  print: "Impresión",
  view: "Consulta",
  job: "Proceso automático",
};

type SearchParams = Promise<{
  desde?: string;
  hasta?: string;
  tabla?: string;
  accion?: string;
  local?: string;
  q?: string;
  page?: string;
}>;

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

function json(value: unknown): string {
  if (value === null || value === undefined) {
    return "—";
  }

  return JSON.stringify(value, null, 2);
}

export default async function AuditoriaPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const ctx = await requireAuditAccess();
  const params = await searchParams;
  const page = parsePage(params.page);
  const esSuperadmin = ctx.app.rol === "superadmin";

  const [auditoria, localesMap, locales] = await Promise.all([
    getAuditoria({
      desde: params.desde,
      hasta: params.hasta,
      tabla: params.tabla,
      accion: params.accion,
      localId: esSuperadmin ? params.local : undefined,
      q: params.q,
      page,
    }),
    getLocalesMap(),
    esSuperadmin ? getLocalesOptions() : Promise.resolve([]),
  ]);

  const { rows, count, pageSize, error } = auditoria;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Auditoría"
        description="Registro inmutable de cambios y accesos. Solo lectura."
      />

      <form className="border-border bg-card grid gap-3 rounded-xl border p-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <div className="space-y-1">
          <label htmlFor="desde" className="text-text-muted text-xs">
            Desde
          </label>
          <Input
            id="desde"
            name="desde"
            type="date"
            defaultValue={params.desde ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="hasta" className="text-text-muted text-xs">
            Hasta
          </label>
          <Input
            id="hasta"
            name="hasta"
            type="date"
            defaultValue={params.hasta ?? ""}
            className="h-10"
          />
        </div>
        {esSuperadmin ? (
          <div className="space-y-1">
            <label htmlFor="local" className="text-text-muted text-xs">
              Local
            </label>
            <select
              id="local"
              name="local"
              defaultValue={params.local ?? ""}
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              <option value="">Todos los locales</option>
              {locales.map((local) => (
                <option key={local.id} value={local.id}>
                  {local.nombre}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <div className="space-y-1">
          <label htmlFor="tabla" className="text-text-muted text-xs">
            Tabla
          </label>
          <Input
            id="tabla"
            name="tabla"
            defaultValue={params.tabla ?? ""}
            placeholder="perfiles"
            className="h-10"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="accion" className="text-text-muted text-xs">
            Acción
          </label>
          <select
            id="accion"
            name="accion"
            defaultValue={params.accion ?? ""}
            className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
          >
            <option value="">Todas</option>
            {ACCIONES.map((accion) => (
              <option key={accion} value={accion}>
                {ACCION_LABELS[accion]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="q" className="text-text-muted text-xs">
            Texto
          </label>
          <Input
            id="q"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="actor, motivo, registro"
            className="h-10"
          />
        </div>
        <div className="flex items-end gap-2">
          <Button type="submit" className="h-10 flex-1">
            Filtrar
          </Button>
          <Button asChild variant="outline" className="h-10">
            <a href="/auditoria">Limpiar</a>
          </Button>
        </div>
      </form>

      {!esSuperadmin ? (
        <p className="text-text-muted text-xs">
          Solo se muestran eventos de tu local. Las acciones del
          superadministrador no aparecen en esta vista.
        </p>
      ) : null}

      {error ? <ErrorState description={error} /> : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay eventos"
          description="Ajusta los filtros o realiza una operación para generar auditoría."
        />
      ) : null}

      {rows.length > 0 ? (
        <>
          <p className="text-text-muted text-xs">
            {count} evento(s) encontrados.
          </p>
          <div className="border-border bg-card overflow-x-auto rounded-xl border">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Acción</TableHead>
                  <TableHead>Tabla</TableHead>
                  <TableHead>Registro</TableHead>
                  <TableHead>Local</TableHead>
                  <TableHead>Detalle</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={`${row.id}-${row.created_at}`}>
                    <TableCell className="text-text-secondary whitespace-nowrap">
                      {formatDateTime(row.created_at)}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5">
                        <p className="text-sm">
                          {row.actor_email ?? "Sistema"}
                        </p>
                        <p className="text-text-muted text-[11px]">
                          {row.actor_rol ?? "—"}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="border-border bg-surface-2 rounded-full border px-2 py-0.5 text-xs">
                        {ACCION_LABELS[
                          row.accion as (typeof ACCIONES)[number]
                        ] ?? row.accion}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {row.tabla}
                    </TableCell>
                    <TableCell className="text-text-muted max-w-40 truncate font-mono text-xs">
                      {row.registro_id ?? "—"}
                    </TableCell>
                    <TableCell className="text-text-secondary">
                      {row.local_id
                        ? (localesMap[row.local_id] ?? "—")
                        : "Global"}
                    </TableCell>
                    <TableCell>
                      <details className="max-w-xl">
                        <summary className="text-primary-700 cursor-pointer text-xs font-medium">
                          Ver
                        </summary>
                        <div className="mt-2 space-y-2 text-xs">
                          {row.motivo ? (
                            <p>
                              <span className="text-text-muted">Motivo: </span>
                              {row.motivo}
                            </p>
                          ) : null}
                          <div className="flex flex-wrap gap-1">
                            {row.campos_cambiados.map((campo) => (
                              <span
                                key={campo}
                                className="bg-surface-2 rounded px-1.5 py-0.5 font-mono text-[11px]"
                              >
                                {campo}
                              </span>
                            ))}
                          </div>
                          <div className="grid gap-2 lg:grid-cols-2">
                            <div>
                              <p className="mb-1 font-medium">Antes</p>
                              <pre className="bg-surface-2 max-h-64 overflow-auto rounded-lg p-2 font-mono text-[11px]">
                                {json(row.datos_antes)}
                              </pre>
                            </div>
                            <div>
                              <p className="mb-1 font-medium">Después</p>
                              <pre className="bg-surface-2 max-h-64 overflow-auto rounded-lg p-2 font-mono text-[11px]">
                                {json(row.datos_despues)}
                              </pre>
                            </div>
                          </div>
                          <p className="text-text-muted font-mono text-[10px]">
                            request_id: {row.request_id ?? "—"} · IP:{" "}
                            {row.ip ?? "—"}
                          </p>
                        </div>
                      </details>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Pagination
            page={page}
            pageSize={pageSize}
            count={count}
            basePath="/auditoria"
            params={{
              desde: params.desde,
              hasta: params.hasta,
              tabla: params.tabla,
              accion: params.accion,
              local: params.local,
              q: params.q,
            }}
          />
        </>
      ) : null}
    </div>
  );
}
