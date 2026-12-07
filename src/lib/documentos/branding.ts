import "server-only";

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { BrandingPdf } from "@/lib/contratos/pdf/documento";
import type { createClient } from "@/lib/supabase/server";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

function leerAssetPublico(path: string | null | undefined): Buffer | undefined {
  if (!path) return undefined;
  const fullPath = join(process.cwd(), "public", path);
  if (!existsSync(fullPath)) return undefined;
  return readFileSync(fullPath);
}

export async function cargarBrandingDocumentos(
  supabase: SupabaseServerClient,
  localId: string,
): Promise<BrandingPdf | undefined> {
  const { data } = await supabase
    .from("configuracion_documentos")
    .select(
      "logo_path, marca_agua_path, sello_path, encabezado_texto, pie_texto",
    )
    .eq("local_id", localId)
    .maybeSingle();

  if (!data) return undefined;

  return {
    logo: leerAssetPublico(data.logo_path),
    watermark: leerAssetPublico(data.marca_agua_path),
    stamp: leerAssetPublico(data.sello_path),
    encabezado: data.encabezado_texto ?? undefined,
    pie: data.pie_texto ?? undefined,
  };
}
