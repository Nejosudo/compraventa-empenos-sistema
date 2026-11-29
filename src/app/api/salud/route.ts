import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

/**
 * Health check para monitoreo. No toca la base de datos ni expone secretos:
 * informa si el proceso está vivo y si el entorno público está configurado.
 */
export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      service: "compraventa-sistema",
      supabaseConfigured: isSupabaseConfigured(),
      timestamp: new Date().toISOString(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
