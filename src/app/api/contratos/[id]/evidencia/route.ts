import { NextResponse, type NextRequest } from "next/server";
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
  const { data: contrato } = await supabase
    .from("contratos_generados")
    .select("evidencia_documento_id")
    .eq("id", id)
    .maybeSingle();

  if (!contrato?.evidencia_documento_id) {
    return NextResponse.json(
      { error: "El contrato no tiene evidencia." },
      { status: 404 },
    );
  }

  const result = await getDocumentRedirectUrl(contrato.evidencia_documento_id);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.message },
      { status: result.status },
    );
  }

  return NextResponse.redirect(result.url);
}
