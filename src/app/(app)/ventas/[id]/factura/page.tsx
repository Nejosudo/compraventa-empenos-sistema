import { notFound, redirect } from "next/navigation";

import { getFacturaIdPorVenta } from "@/features/facturas/queries";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Factura" };

export default async function FacturaVentaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const factura = await getFacturaIdPorVenta(id);

  if (!factura) {
    notFound();
  }

  redirect(`/facturas/${factura.id}`);
}
