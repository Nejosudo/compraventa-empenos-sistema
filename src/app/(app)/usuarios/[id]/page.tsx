import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { EstadoBadge, MfaBadge, RolBadge } from "@/components/badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  EditUserForm,
  UserResetPanel,
} from "@/features/usuarios/components/edit-user-form";
import { getUsuario } from "@/features/usuarios/queries";
import { requireAdminOrSuperadmin } from "@/lib/auth/guards";
import { getLocalesMap } from "@/lib/queries/locales";
import type { Rol } from "@/types/domain";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar usuario" };

export default async function UsuarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireAdminOrSuperadmin();
  const { id } = await params;
  const [{ usuario }, localesMap] = await Promise.all([
    getUsuario(id),
    getLocalesMap(),
  ]);

  if (!usuario) {
    notFound();
  }

  const puedeGestionar =
    ctx.app.rol === "superadmin" ||
    (ctx.app.rol === "administrador" &&
      usuario.local_id === ctx.profile.local_id &&
      (usuario.rol === "colaborador" || usuario.rol === "auditor"));

  const esPropio = usuario.id === ctx.profile.id;
  const puedeEditar = esPropio || puedeGestionar;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${usuario.nombres} ${usuario.apellidos}`}
        description={usuario.email}
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/usuarios">Volver</Link>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <RolBadge rol={usuario.rol} />
        <EstadoBadge activo={usuario.activo} />
        <MfaBadge habilitado={usuario.mfa_habilitado} />
        <span className="text-text-muted text-xs">
          {usuario.local_id
            ? (localesMap[usuario.local_id] ?? "Local")
            : "Global"}
        </span>
      </div>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Datos del usuario</CardTitle>
        </CardHeader>
        <CardContent>
          {puedeEditar ? (
            <EditUserForm
              usuario={usuario}
              actorRol={ctx.app.rol as Rol}
              isSelf={esPropio}
            />
          ) : (
            <p className="text-text-secondary text-sm">
              Solo un superadministrador puede modificar a este usuario.
            </p>
          )}
        </CardContent>
      </Card>

      {puedeGestionar ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Seguridad</CardTitle>
          </CardHeader>
          <CardContent>
            <UserResetPanel usuario={usuario} isSelf={esPropio} />
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
