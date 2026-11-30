import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/pagination";
import {
  EstadoBadge,
  MfaBadge,
  RolBadge,
  TempPasswordBadge,
} from "@/components/badges";
import { EmptyState, ErrorState } from "@/components/feedback/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getUsuarios } from "@/features/usuarios/queries";
import { requireAdminOrSuperadmin } from "@/lib/auth/guards";
import { getLocalesMap } from "@/lib/queries/locales";
import { ROLES, ROLE_LABELS, type Rol } from "@/types/domain";

export const dynamic = "force-dynamic";
export const metadata = { title: "Usuarios" };

type SearchParams = Promise<{
  q?: string;
  rol?: string;
  activo?: string;
  page?: string;
}>;

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

export default async function UsuariosPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdminOrSuperadmin();
  const params = await searchParams;
  const page = parsePage(params.page);
  const rol = ROLES.includes(params.rol as Rol)
    ? (params.rol as Rol)
    : undefined;
  const activo =
    params.activo === "true" || params.activo === "false"
      ? params.activo
      : undefined;

  const [{ rows, count, pageSize, error }, localesMap] = await Promise.all([
    getUsuarios({ q: params.q, rol, activo, page }),
    getLocalesMap(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usuarios"
        description="Cuentas internas, roles, estado y seguridad."
        actions={
          <Button asChild className="h-10">
            <Link href="/usuarios/nuevo">Nuevo usuario</Link>
          </Button>
        }
      />

      <form className="border-border bg-card grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_180px_160px_auto]">
        <Input
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="Buscar por nombre, apellido o correo"
          className="h-10"
        />
        <select
          name="rol"
          defaultValue={rol ?? ""}
          className="border-input h-10 rounded-lg border bg-transparent px-2.5 text-sm"
        >
          <option value="">Todos los roles</option>
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
        </select>
        <select
          name="activo"
          defaultValue={activo ?? ""}
          className="border-input h-10 rounded-lg border bg-transparent px-2.5 text-sm"
        >
          <option value="">Todos los estados</option>
          <option value="true">Activos</option>
          <option value="false">Inactivos</option>
        </select>
        <Button type="submit" className="h-10">
          Filtrar
        </Button>
      </form>

      {error ? <ErrorState description={error} /> : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay usuarios para mostrar"
          description="Ajusta los filtros o crea el primer usuario."
          action={
            <Button asChild className="h-10">
              <Link href="/usuarios/nuevo">Crear usuario</Link>
            </Button>
          }
        />
      ) : null}

      {rows.length > 0 ? (
        <>
          <div className="border-border bg-card overflow-x-auto rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Correo</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Local</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>MFA</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((usuario) => (
                  <TableRow key={usuario.id}>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium">
                          {usuario.nombres} {usuario.apellidos}
                        </span>
                        <TempPasswordBadge
                          pendiente={usuario.debe_cambiar_password}
                        />
                      </div>
                    </TableCell>
                    <TableCell className="text-text-secondary">
                      {usuario.email}
                    </TableCell>
                    <TableCell>
                      <RolBadge rol={usuario.rol} />
                    </TableCell>
                    <TableCell className="text-text-secondary">
                      {usuario.local_id
                        ? (localesMap[usuario.local_id] ?? "—")
                        : "Global"}
                    </TableCell>
                    <TableCell>
                      <EstadoBadge activo={usuario.activo} />
                    </TableCell>
                    <TableCell>
                      <MfaBadge habilitado={usuario.mfa_habilitado} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/usuarios/${usuario.id}`}>Editar</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Pagination
            page={page}
            pageSize={pageSize}
            count={count}
            basePath="/usuarios"
            params={{ q: params.q, rol, activo }}
          />
        </>
      ) : null}
    </div>
  );
}
