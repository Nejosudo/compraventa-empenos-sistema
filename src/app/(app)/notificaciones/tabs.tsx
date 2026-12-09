import Link from "next/link";

const ESTADOS = [
  { valor: "todas", etiqueta: "Todas" },
  { valor: "no_leidas", etiqueta: "No leídas" },
  { valor: "leidas", etiqueta: "Leídas" },
  { valor: "archivadas", etiqueta: "Archivadas" },
] as const;

export type EstadoNotificacionTab = (typeof ESTADOS)[number]["valor"];

export function NotificacionesTabs({
  estado,
  tipo,
}: {
  estado: EstadoNotificacionTab;
  tipo?: string;
}) {
  return (
    <div className="border-border bg-surface-2 inline-flex flex-wrap gap-1 rounded-xl border p-1">
      {ESTADOS.map((tab) => {
        const activo = tab.valor === estado;
        const params = new URLSearchParams({ estado: tab.valor });

        if (tipo) {
          params.set("tipo", tipo);
        }

        return (
          <Link
            key={tab.valor}
            href={`/notificaciones?${params.toString()}`}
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
      })}
    </div>
  );
}
