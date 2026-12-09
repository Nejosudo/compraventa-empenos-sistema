import "server-only";

import { createClient } from "@/lib/supabase/server";

export type ResultadoBusqueda = {
  id: string;
  entidad_tipo: string;
  titulo: string;
  detalle: string;
  url: string;
};

export type GrupoBusqueda = {
  tipo: string;
  etiqueta: string;
  items: ResultadoBusqueda[];
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function parseGrupos(data: unknown): GrupoBusqueda[] {
  const raw = asRecord(data);
  const grupos = Array.isArray(raw.grupos) ? raw.grupos : [];

  return grupos.flatMap((grupo) => {
    const g = asRecord(grupo);
    const items = Array.isArray(g.items) ? g.items : [];

    if (typeof g.tipo !== "string") {
      return [];
    }

    return [
      {
        tipo: g.tipo,
        etiqueta:
          typeof g.etiqueta === "string"
            ? g.etiqueta
            : g.tipo.replaceAll("_", " "),
        items: items.flatMap((item) => {
          const i = asRecord(item);

          if (
            typeof i.id !== "string" ||
            typeof i.url !== "string" ||
            typeof i.titulo !== "string"
          ) {
            return [];
          }

          return [
            {
              id: i.id,
              entidad_tipo: String(i.entidad_tipo ?? ""),
              titulo: i.titulo,
              detalle: String(i.detalle ?? ""),
              url: i.url,
            },
          ];
        }),
      },
    ];
  });
}

export async function getBusqueda(q: string): Promise<{
  grupos: GrupoBusqueda[];
  total: number;
  query: string;
  error: string | null;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_buscar_global", { p_q: q });
  const raw = asRecord(data);

  return {
    grupos: parseGrupos(data),
    total: Number(raw.total ?? 0),
    query: typeof raw.query === "string" ? raw.query : q,
    error: error?.message ?? null,
  };
}
