import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { ClienteForm } from "@/features/clientes/components/cliente-form";
import { getClienteDetalle } from "@/features/clientes/queries";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar cliente" };

export default async function EditarClientePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const { id } = await params;
  const { cliente } = await getClienteDetalle(id);

  if (!cliente) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Editar cliente"
        description={`${cliente.tipo_documento} ${cliente.documento}`}
      />
      <Card className="ring-border">
        <CardContent>
          <ClienteForm
            mode="edit"
            initial={cliente}
            puedeCambiarEstado={ctx.app.rol === "administrador"}
          />
        </CardContent>
      </Card>
    </div>
  );
}
