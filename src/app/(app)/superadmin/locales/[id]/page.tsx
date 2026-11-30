import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { EstadoBadge, MfaBadge, RolBadge } from "@/components/badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  EditLocalForm,
  LocalStateActions,
} from "@/features/locales/components/local-forms";
import { getLocal, getLocalUsers } from "@/features/locales/queries";
import { requireSuperadmin } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Local" };

export default async function LocalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireSuperadmin();
  const { id } = await params;
  const [{ local }, { users }] = await Promise.all([
    getLocal(id),
    getLocalUsers(id),
  ]);

  if (!local) {
    notFound();
  }

  const estadoStyles =
    local.estado === "activo"
      ? "border-success-border bg-success-surface text-success"
      : local.estado === "suspendido"
        ? "border-warning-border bg-warning-surface text-warning"
        : "border-neutral-border bg-neutral-surface text-neutral";

  return (
    <div className="space-y-6">
      <PageHeader
        title={local.nombre}
        description={local.nit ? `NIT ${local.nit}` : "Local sin NIT"}
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/superadmin/locales">Volver</Link>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${estadoStyles}`}
        >
          {local.estado === "activo"
            ? "Activo"
            : local.estado === "suspendido"
              ? "Suspendido"
              : "Archivado"}
        </span>
        <span className="text-text-muted text-xs">
          {local.ciudad ?? "Sin ciudad"} · {local.zona_horaria} · {local.moneda}
        </span>
      </div>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Datos del local</CardTitle>
        </CardHeader>
        <CardContent>
          <EditLocalForm local={local} />
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Estado del local</CardTitle>
        </CardHeader>
        <CardContent>
          <LocalStateActions local={local} />
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Usuarios del local</CardTitle>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <p className="text-text-secondary text-sm">
              Este local no tiene usuarios.
            </p>
          ) : (
            <div className="border-border overflow-x-auto rounded-xl border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Correo</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>MFA</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.nombres} {user.apellidos}
                      </TableCell>
                      <TableCell className="text-text-secondary">
                        {user.email}
                      </TableCell>
                      <TableCell>
                        <RolBadge rol={user.rol} />
                      </TableCell>
                      <TableCell>
                        <EstadoBadge activo={user.activo} />
                      </TableCell>
                      <TableCell>
                        <MfaBadge habilitado={user.mfa_habilitado} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/usuarios/${user.id}`}>Editar</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
