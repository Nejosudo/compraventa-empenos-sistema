import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { CreateUserForm } from "@/features/usuarios/components/create-user-form";
import { requireAdminOrSuperadmin } from "@/lib/auth/guards";
import { getLocalesMap, getLocalesOptions } from "@/lib/queries/locales";
import type { Rol } from "@/types/domain";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nuevo usuario" };

export default async function NuevoUsuarioPage() {
  const ctx = await requireAdminOrSuperadmin();
  const [locales, localesMap] = await Promise.all([
    ctx.app.rol === "superadmin" ? getLocalesOptions() : Promise.resolve([]),
    getLocalesMap(),
  ]);

  const fixedLocalName = ctx.profile.local_id
    ? localesMap[ctx.profile.local_id]
    : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nuevo usuario"
        description="Crea la cuenta de acceso y su perfil. La clave temporal se muestra una sola vez."
      />

      <Card className="ring-border">
        <CardContent>
          <CreateUserForm
            actorRol={ctx.app.rol as Rol}
            locales={locales}
            fixedLocalName={fixedLocalName}
          />
        </CardContent>
      </Card>
    </div>
  );
}
