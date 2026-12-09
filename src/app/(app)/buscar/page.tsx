import Link from "next/link";

import { EmptyState, ErrorState } from "@/components/feedback/states";
import { PageHeader } from "@/components/layout/page-header";
import { getBusqueda } from "@/features/busqueda/queries";
import { requireRole } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Buscar" };

type SearchParams = Promise<{ q?: string }>;

export default async function BuscarPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireRole(["administrador", "colaborador", "superadmin"]);
  const { q } = await searchParams;
  const texto = (q ?? "").trim();

  if (texto.length < 2) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Buscar"
          description="Encuentra clientes, artículos y operaciones en un solo lugar."
        />
        <EmptyState
          title="Escribe al menos 2 caracteres."
          description="Busca por documento, nombre, teléfono, placa, serial, código interno o número de operación."
        />
      </div>
    );
  }

  const { grupos, total, error } = await getBusqueda(texto);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Resultados para “${texto}”`}
        description={`${total} coincidencia(s) en tu local y rol.`}
      />

      {error ? (
        <ErrorState
          title="No se pudo completar la búsqueda"
          description={error}
        />
      ) : grupos.length === 0 ? (
        <EmptyState
          title="Sin resultados."
          description="Revisa el texto o busca por documento, placa, serial, código o número de operación."
        />
      ) : (
        <div className="space-y-6">
          {grupos.map((grupo) => (
            <section key={grupo.tipo} className="space-y-2">
              <h2 className="text-text-muted text-xs font-semibold tracking-wide uppercase">
                {grupo.etiqueta}
              </h2>
              <ul className="border-border bg-card divide-border divide-y overflow-hidden rounded-xl border">
                {grupo.items.map((item) => (
                  <li key={`${grupo.tipo}-${item.id}`}>
                    <Link
                      href={item.url}
                      className="hover:bg-surface-2 flex flex-col gap-0.5 px-4 py-3 transition-colors"
                    >
                      <span className="text-sm font-medium">{item.titulo}</span>
                      <span className="text-text-muted text-xs">
                        {item.detalle || "—"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
