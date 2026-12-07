import "server-only";

import { createHash } from "node:crypto";

import { renderFacturaPdf } from "@/lib/facturas/pdf/render";
import { cargarBrandingDocumentos } from "@/lib/documentos/branding";
import { createAdminClient } from "@/lib/supabase/admin";
import type { createClient } from "@/lib/supabase/server";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

type FacturaPreparada = {
  factura_id: string;
  numero: string;
  tipo: string;
  estado: string;
  snapshot: Record<string, unknown>;
  snapshot_hash: string;
  documento_id: string | null;
};

export async function asegurarPdfFactura(
  supabase: SupabaseServerClient,
  facturaId: string,
  opciones: { forzar?: boolean } = {},
): Promise<{ documentoId: string; hash: string }> {
  const { data: factura, error } = await supabase
    .from("facturas")
    .select(
      "id, local_id, numero, tipo, estado, documento_id, formato_version, snapshot, snapshot_hash",
    )
    .eq("id", facturaId)
    .maybeSingle();

  if (error || !factura) {
    throw new Error("Factura no disponible.");
  }

  if (factura.documento_id && !opciones.forzar) {
    return {
      documentoId: factura.documento_id,
      hash: factura.snapshot_hash ?? "",
    };
  }

  const { data: preparada, error: prepararError } = await supabase.rpc(
    "fn_preparar_factura",
    { p_factura_id: facturaId },
  );

  if (prepararError || !preparada) {
    throw new Error(
      prepararError?.message.replace(/^AUTH_\d+:\s*/, "") ??
        "No se pudo preparar la factura.",
    );
  }

  const datos = preparada as unknown as FacturaPreparada;
  const branding = await cargarBrandingDocumentos(supabase, factura.local_id);
  const pdf = await renderFacturaPdf({
    numero: datos.numero,
    tipo: factura.tipo === "venta" ? "factura" : "recibo",
    estado: factura.estado,
    snapshot: datos.snapshot,
    snapshotHash: datos.snapshot_hash,
    branding,
  });

  const hash = createHash("sha256").update(pdf).digest("hex");
  const path = `${factura.local_id}/${factura.id}/v${factura.formato_version}.pdf`;
  const admin = createAdminClient();
  const { error: uploadError } = await admin.storage
    .from("facturas")
    .upload(path, pdf, { contentType: "application/pdf", upsert: true });

  if (uploadError) {
    throw new Error("No se pudo guardar el PDF de la factura.");
  }

  const { data: documentoId, error: registroError } = await supabase.rpc(
    "fn_registrar_documento_factura",
    {
      p_factura_id: factura.id,
      p_nombre:
        factura.tipo === "venta"
          ? `Factura ${datos.numero}.pdf`
          : `Recibo ${datos.numero}.pdf`,
      p_storage_path: path,
      p_mime: "application/pdf",
      p_tamano: pdf.length,
      p_hash_sha256: hash,
    },
  );

  if (registroError || !documentoId) {
    throw new Error(
      registroError?.message.replace(/^AUTH_\d+:\s*/, "") ??
        "No se pudo registrar el PDF.",
    );
  }

  return { documentoId, hash };
}
