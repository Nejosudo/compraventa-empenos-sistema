import { ErrorState } from "@/components/feedback/states";
import { PageHeader } from "@/components/layout/page-header";
import {
  getHistorialImportExport,
  getImportacionDetalle,
} from "@/features/importacion/queries";
import { requireRole } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

import { ExportarModulos } from "./exportar";
import { HistorialImportExport } from "./historial";
import { ImportacionDetalle } from "./importacion-detalle";
import { ImportarCsv } from "./importar";
import { ImportExportTabs, type VistaImportExport } from "./tabs";

export const dynamic = "force-dynamic";
export const metadata = { title: "Importar y exportar" };

type SearchParams = Promise<{
  vista?: string;
  importacion?: string;
}>;

const VISTAS: VistaImportExport[] = ["importar", "exportar", "historial"];

export default async function ImportarExportarPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const ctx = await requireRole(["administrador", "superadmin"]);
  const esSuperadmin = ctx.app.rol === "superadmin";
  const query = await searchParams;

  const vista: VistaImportExport = esSuperadmin
    ? query.vista === "historial"
      ? "historial"
      : "exportar"
    : (VISTAS.find((valor) => valor === query.vista) ?? "importar");

  const { importaciones, exportaciones, error } =
    await getHistorialImportExport();

  const detalle =
    vista === "importar" && query.importacion
      ? await getImportacionDetalle(query.importacion)
      : null;

  const supabase = await createClient();
  const { data: locales } = esSuperadmin
    ? await supabase
        .from("locales")
        .select("id, nombre")
        .order("nombre", { ascending: true })
    : { data: [] };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Importar y exportar"
        description={
          esSuperadmin
            ? "Respaldo lógico completo de un local o de la plataforma, con manifiesto y hashes."
            : "Carga clientes y artículos desde CSV y exporta cualquier módulo con metadatos y hash."
        }
      />

      <ImportExportTabs vista={vista} puedeImportar={!esSuperadmin} />

      {error ? (
        <ErrorState
          title="No se pudo cargar el historial"
          description={error}
        />
      ) : null}

      {vista === "importar" && !esSuperadmin ? (
        detalle?.importacion ? (
          <ImportacionDetalle
            importacion={detalle.importacion}
            filas={detalle.filas}
          />
        ) : (
          <ImportarCsv />
        )
      ) : null}

      {vista === "exportar" ? (
        <ExportarModulos esSuperadmin={esSuperadmin} locales={locales ?? []} />
      ) : null}

      {vista === "historial" && !error ? (
        <HistorialImportExport
          importaciones={importaciones}
          exportaciones={exportaciones}
        />
      ) : null}
    </div>
  );
}
