import { NextResponse, type NextRequest } from "next/server";

import { asegurarPdfFactura } from "@/features/facturas/server";
import { getDocumentRedirectUrl } from "@/features/storage/download";
import { getSessionClaims } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const claims = await getSessionClaims();

  if (!claims) {
    return NextResponse.json({ error: "Sesión no válida." }, { status: 401 });
  }

  const { id } = await params;
  const supabase = await createClient();
  const { data: factura } = await supabase
    .from("facturas")
    .select("id, documento_id")
    .eq("id", id)
    .maybeSingle();

  if (!factura) {
    return NextResponse.json(
      { error: "Factura no encontrada." },
      { status: 404 },
    );
  }

  let documentoId = factura.documento_id;

  if (!documentoId) {
    try {
      const resultado = await asegurarPdfFactura(supabase, factura.id);
      documentoId = resultado.documentoId;
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "No se pudo generar el PDF.",
        },
        { status: 422 },
      );
    }
  }

  let result = await getDocumentRedirectUrl(documentoId);

  if (!result.ok && result.status === 404) {
    try {
      const regenerado = await asegurarPdfFactura(supabase, factura.id, {
        forzar: true,
      });
      result = await getDocumentRedirectUrl(regenerado.documentoId);
    } catch {
      // Se devuelve el error original.
    }
  }

  if (!result.ok) {
    return NextResponse.json(
      { error: result.message },
      { status: result.status },
    );
  }

  return NextResponse.redirect(result.url);
}
