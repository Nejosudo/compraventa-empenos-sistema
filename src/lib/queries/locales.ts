import "server-only";

import { createClient } from "@/lib/supabase/server";

export type LocalOption = {
  id: string;
  nombre: string;
  estado: string;
};

export async function getLocalesOptions(): Promise<LocalOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("locales")
    .select("id, nombre, estado")
    .order("nombre", { ascending: true });

  if (error) {
    return [];
  }

  return data ?? [];
}

export async function getLocalesMap(): Promise<Record<string, string>> {
  const locales = await getLocalesOptions();

  return Object.fromEntries(locales.map((local) => [local.id, local.nombre]));
}
