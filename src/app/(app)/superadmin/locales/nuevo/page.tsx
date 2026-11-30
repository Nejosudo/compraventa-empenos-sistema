import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { CreateLocalForm } from "@/features/locales/components/create-local-form";
import { requireSuperadmin } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nuevo local" };

export default async function NuevoLocalPage() {
  await requireSuperadmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nuevo local"
        description="Crea el local, su configuración, consecutivos y el administrador inicial."
      />

      <Card className="ring-border">
        <CardContent>
          <CreateLocalForm />
        </CardContent>
      </Card>
    </div>
  );
}
