import Link from "next/link";

import { ErrorState } from "@/components/feedback/states";
import { PageHeader } from "@/components/layout/page-header";
import {
  getInconsistencias,
  getOperacionesCorregibles,
} from "@/features/trazabilidad/queries";
import { requireRole } from "@/lib/auth/guards";
import { todayBusinessDate } from "@/lib/dates";

import { CorregirFecha } from "./corregir-fecha";
import { InconsistenciasPanel } from "./inconsistencias";
import { TrazabilidadTabs, type TrazabilidadVista } from "./tabs";

export const dynamic = "force-dynamic";
export const metadata = { title: "Trazabilidad" };

type SearchParams = Promise<{
  vista?: string;
  estado?: string;
  severidad?: string;
}>;

const ESTADOS = ["abierta", "revisada", "resuelta", "descartada"] as const;
const SEVERIDADES = ["baja", "media", "alta", "critica"] as const;

function filtroHref(
  vista: TrazabilidadVista,
  estado?: string,
  severidad?: string,
): string {
  const params = new URLSearchParams({ vista });

  if (estado) {
    params.set("estado", estado);
  }

  if (severidad) {
    params.set("severidad", severidad);
  }

  return `/trazabilidad?${params.toString()}`;
}

function Chip({
  href,
  activo,
  children,
}: {
  href: string;
  activo: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      className={`rounded-full border px-3 py-1 text-xs transition-colors ${
        activo
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border text-text-muted hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}

export default async function TrazabilidadPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const ctx = await requireRole(["administrador", "colaborador"]);
  const esAdmin = ctx.app.rol === "administrador";
  const query = await searchParams;

  const vista: TrazabilidadVista =
    esAdmin && query.vista === "fechas" ? "fechas" : "inconsistencias";
  const estado = ESTADOS.find((valor) => valor === query.estado);
  const severidad = SEVERIDADES.find((valor) => valor === query.severidad);

  const { items, resumen, error } = await getInconsistencias({
    estado,
    severidad,
  });

  const operaciones =
    vista === "fechas" ? await getOperacionesCorregibles() : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Trazabilidad y control"
        description="Historia por entidad, corrección auditada de fechas e inconsistencias operativas."
      />

      <TrazabilidadTabs vista={vista} esAdmin={esAdmin} />

      {vista === "fechas" ? (
        operaciones?.error ? (
          <ErrorState
            title="No se pudieron cargar las operaciones"
            description={operaciones.error}
          />
        ) : (
          <CorregirFecha
            operaciones={operaciones?.items ?? []}
            hoy={todayBusinessDate()}
          />
        )
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-text-muted text-xs">Estado:</span>
            <Chip
              href={filtroHref(vista, undefined, severidad)}
              activo={!estado}
            >
              Todas
            </Chip>
            <Chip
              href={filtroHref(vista, "abierta", severidad)}
              activo={estado === "abierta"}
            >
              Abiertas
            </Chip>
            <Chip
              href={filtroHref(vista, "revisada", severidad)}
              activo={estado === "revisada"}
            >
              Revisadas
            </Chip>
            <Chip
              href={filtroHref(vista, "resuelta", severidad)}
              activo={estado === "resuelta"}
            >
              Resueltas
            </Chip>
            <Chip
              href={filtroHref(vista, "descartada", severidad)}
              activo={estado === "descartada"}
            >
              Descartadas
            </Chip>
            <span className="text-text-muted ml-2 text-xs">Severidad:</span>
            <Chip
              href={filtroHref(vista, estado, undefined)}
              activo={!severidad}
            >
              Todas
            </Chip>
            <Chip
              href={filtroHref(vista, estado, "critica")}
              activo={severidad === "critica"}
            >
              Críticas
            </Chip>
            <Chip
              href={filtroHref(vista, estado, "alta")}
              activo={severidad === "alta"}
            >
              Altas
            </Chip>
            <Chip
              href={filtroHref(vista, estado, "media")}
              activo={severidad === "media"}
            >
              Medias
            </Chip>
            <Chip
              href={filtroHref(vista, estado, "baja")}
              activo={severidad === "baja"}
            >
              Bajas
            </Chip>
          </div>

          {error ? (
            <ErrorState
              title="No se pudieron cargar las inconsistencias"
              description={error}
            />
          ) : (
            <InconsistenciasPanel
              items={items}
              resumen={resumen}
              esAdmin={esAdmin}
            />
          )}
        </div>
      )}
    </div>
  );
}
