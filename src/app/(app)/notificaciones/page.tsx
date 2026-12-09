import { EmptyState, ErrorState } from "@/components/feedback/states";
import { PageHeader } from "@/components/layout/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  getNotificaciones,
  getPreferenciasNotificacion,
} from "@/features/notificaciones/queries";
import {
  TIPOS_NOTIFICACION,
  etiquetaTipo,
} from "@/features/notificaciones/format";
import { requireRole } from "@/lib/auth/guards";

import { AccionesBandeja } from "./acciones-bandeja";
import { NotificacionItem } from "./notificacion-item";
import { PreferenciasNotificacion } from "./preferencias";
import { NotificacionesTabs, type EstadoNotificacionTab } from "./tabs";

export const dynamic = "force-dynamic";
export const metadata = { title: "Notificaciones" };

type SearchParams = Promise<{
  estado?: string;
  tipo?: string;
}>;

const ESTADOS: EstadoNotificacionTab[] = [
  "todas",
  "no_leidas",
  "leidas",
  "archivadas",
];

export default async function NotificacionesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const ctx = await requireRole(["administrador", "colaborador"]);
  const esAdmin = ctx.app.rol === "administrador";
  const query = await searchParams;

  const estado = ESTADOS.find((valor) => valor === query.estado) ?? "todas";
  const tipo = TIPOS_NOTIFICACION.find((valor) => valor === query.tipo);

  const { items, resumen, error } = await getNotificaciones({ estado, tipo });
  const preferencias = await getPreferenciasNotificacion();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notificaciones"
        description="Avisos internos de inconsistencias, vencimientos y procesos del sistema."
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="border-border bg-surface-2 flex flex-wrap gap-4 rounded-xl border px-4 py-3 text-sm">
          <span>
            <span className="text-text-muted">Sin leer: </span>
            <strong>{resumen.no_leidas}</strong>
          </span>
          <span>
            <span className="text-text-muted">Archivadas: </span>
            <strong>{resumen.archivadas}</strong>
          </span>
          <span>
            <span className="text-text-muted">Total: </span>
            <strong>{resumen.total}</strong>
          </span>
        </div>
      </div>

      <AccionesBandeja esAdmin={esAdmin} noLeidas={resumen.no_leidas} />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <NotificacionesTabs estado={estado} tipo={tipo} />

        <form
          action="/notificaciones"
          method="get"
          className="flex flex-wrap items-end gap-2"
        >
          <input type="hidden" name="estado" value={estado} />
          <label className="space-y-1 text-xs">
            <span className="text-text-muted">Tipo</span>
            <select
              name="tipo"
              defaultValue={tipo ?? ""}
              className="border-input bg-background h-8 rounded-lg border px-2 text-sm"
            >
              <option value="">Todos los tipos</option>
              {TIPOS_NOTIFICACION.map((valor) => (
                <option key={valor} value={valor}>
                  {etiquetaTipo(valor)}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit" variant="outline" size="sm">
            Filtrar
          </Button>
        </form>
      </div>

      {error ? (
        <ErrorState
          title="No se pudieron cargar las notificaciones"
          description={error}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No hay notificaciones con estos filtros."
          description={
            esAdmin
              ? "Ejecuta “Revisar vencimientos” para buscar empeños, cuotas y traspasos pendientes."
              : "Cuando el sistema registre algo que requiera tu atención, aparecerá aquí."
          }
        />
      ) : (
        <ul className="space-y-3">
          {items.map((notificacion) => (
            <NotificacionItem
              key={notificacion.id}
              notificacion={notificacion}
            />
          ))}
        </ul>
      )}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Preferencias</CardTitle>
          <CardDescription>
            Desactiva los tipos que no quieres recibir. Las notificaciones
            anteriores se conservan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {preferencias.error ? (
            <p className="text-danger text-sm" role="alert">
              {preferencias.error}
            </p>
          ) : (
            <PreferenciasNotificacion preferencias={preferencias.items} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
