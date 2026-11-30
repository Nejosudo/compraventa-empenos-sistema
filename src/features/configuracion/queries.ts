import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function getConfiguracion(localId: string) {
  const supabase = await createClient();

  const [localResult, parametrosResult, consecutivosResult] = await Promise.all(
    [
      supabase
        .from("locales")
        .select(
          "id, nombre, nit, direccion, ciudad, departamento, telefono, email, zona_horaria, moneda, estado",
        )
        .eq("id", localId)
        .maybeSingle(),
      supabase
        .from("parametros_local")
        .select("id, clave, valor, tipo, grupo, descripcion, updated_at")
        .eq("local_id", localId)
        .order("grupo", { ascending: true })
        .order("clave", { ascending: true }),
      supabase
        .from("consecutivos")
        .select("id, tipo, prefijo, anio, ultimo_numero, longitud, updated_at")
        .eq("local_id", localId)
        .order("anio", { ascending: false })
        .order("tipo", { ascending: true }),
    ],
  );

  return {
    local: localResult.data ?? null,
    parametros: parametrosResult.data ?? [],
    consecutivos: consecutivosResult.data ?? [],
    error:
      localResult.error?.message ??
      parametrosResult.error?.message ??
      consecutivosResult.error?.message ??
      null,
  };
}
