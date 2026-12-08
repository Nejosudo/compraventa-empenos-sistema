import Link from "next/link";

const TABS = [
  { vista: "operacion", label: "Operación" },
  { vista: "cartera", label: "Cartera" },
  { vista: "inventario", label: "Inventario" },
] as const;

export type ReporteVistaTab = (typeof TABS)[number]["vista"];

export function ReporteTabs({
  vista,
  desde,
  hasta,
}: {
  vista: ReporteVistaTab;
  desde: string;
  hasta: string;
}) {
  return (
    <div className="border-border bg-surface-2 inline-flex flex-wrap gap-1 rounded-xl border p-1">
      {TABS.map((tab) => {
        const activo = tab.vista === vista;
        const params = new URLSearchParams({
          vista: tab.vista,
          desde,
          hasta,
        });

        return (
          <Link
            key={tab.vista}
            href={`/reportes?${params.toString()}`}
            aria-current={activo ? "page" : undefined}
            className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
              activo
                ? "bg-card text-foreground font-medium shadow-sm"
                : "text-text-muted hover:text-foreground"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
