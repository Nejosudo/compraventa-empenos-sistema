import Link from "next/link";

export type TrazabilidadVista = "inconsistencias" | "fechas";

export function TrazabilidadTabs({
  vista,
  esAdmin,
}: {
  vista: TrazabilidadVista;
  esAdmin: boolean;
}) {
  const tabs: { vista: TrazabilidadVista; label: string }[] = [
    { vista: "inconsistencias", label: "Inconsistencias" },
    ...(esAdmin
      ? [{ vista: "fechas" as const, label: "Corrección de fechas" }]
      : []),
  ];

  return (
    <div className="border-border bg-surface-2 inline-flex flex-wrap gap-1 rounded-xl border p-1">
      {tabs.map((tab) => {
        const activo = tab.vista === vista;

        return (
          <Link
            key={tab.vista}
            href={`/trazabilidad?vista=${tab.vista}`}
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
