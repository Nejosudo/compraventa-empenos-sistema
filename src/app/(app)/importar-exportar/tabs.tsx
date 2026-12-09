import Link from "next/link";

export type VistaImportExport = "importar" | "exportar" | "historial";

const TABS: { vista: VistaImportExport; etiqueta: string }[] = [
  { vista: "importar", etiqueta: "Importar" },
  { vista: "exportar", etiqueta: "Exportar" },
  { vista: "historial", etiqueta: "Historial" },
];

export function ImportExportTabs({
  vista,
  puedeImportar,
}: {
  vista: VistaImportExport;
  puedeImportar: boolean;
}) {
  return (
    <div className="border-border bg-surface-2 inline-flex flex-wrap gap-1 rounded-xl border p-1">
      {TABS.filter((tab) => tab.vista !== "importar" || puedeImportar).map(
        (tab) => {
          const activo = tab.vista === vista;

          return (
            <Link
              key={tab.vista}
              href={`/importar-exportar?vista=${tab.vista}`}
              aria-current={activo ? "page" : undefined}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                activo
                  ? "bg-card text-foreground font-medium shadow-sm"
                  : "text-text-muted hover:text-foreground"
              }`}
            >
              {tab.etiqueta}
            </Link>
          );
        },
      )}
    </div>
  );
}
