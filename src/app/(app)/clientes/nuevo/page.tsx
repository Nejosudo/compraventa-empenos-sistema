import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { ClienteForm } from "@/features/clientes/components/cliente-form";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nuevo cliente" };

export default async function NuevoClientePage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nuevo cliente"
        description="Registra la identificación y el contacto. El documento es único por local."
      />
      <Card className="ring-border">
        <CardContent>
          <ClienteForm mode="create" />
        </CardContent>
      </Card>
    </div>
  );
}
