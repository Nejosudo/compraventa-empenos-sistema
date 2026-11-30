import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/pagination";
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
import { getLocales } from "@/features/locales/queries";
import { requireSuperadmin } from "@/lib/auth/guards";
import { formatBusinessDate } from "@/lib/dates";

export const dynamic = "force-dynamic";
export const metadata = { title: "Locales" };

type SearchParams = Promise<{
  q?: string;
  estado?: string;
  page?: string;
}>;

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

function EstadoLocalBadge({
  estado,
}: {
  estado: "activo" | "suspendido" | "archivado";
}) {
  const styles =
    estado === "activo"
      ? "border-success-border bg-success-surface text-success"
      : estado === "suspendido"
        ? "border-warning-border bg-warning-surface text-warning"
        : "border-neutral-border bg-neutral-surface text-neutral";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${styles}`}
    >
      {estado === "activo"
        ? "Activo"
        : estado === "suspendido"
          ? "Suspendido"
          : "Archivado"}
    </span>
  );
}

export default async function LocalesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireSuperadmin();
  const params = await searchParams;
  const page = parsePage(params.page);
  const { rows, count, pageSize, error } = await getLocales({
    q: params.q,
    estado: params.estado,
    page,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Locales"
        description="Inquilinos del sistema, su estado y administrador inicial."
        actions={
          <Button asChild className="h-10">
            <Link href="/superadmin/locales/nuevo">Nuevo local</Link>
          </Button>
        }
      />

      <form className="border-border bg-card grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_180px_auto]">
        <Input
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="Buscar por nombre o NIT"
          className="h-10"
        />
        <select
          name="estado"
          defaultValue={params.estado ?? ""}
          className="border-input h-10 rounded-lg border bg-transparent px-2.5 text-sm"
        >
          <option value="">Todos los estados</option>
          <option value="activo">Activos</option>
          <option value="suspendido">Suspendidos</option>
          <option value="archivado">Archivados</option>
        </select>
        <Button type="submit" className="h-10">
          Filtrar
        </Button>
      </form>

      {error ? <ErrorState description={error} /> : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay locales"
          description="Crea el primer local y su administrador inicial."
          action={
            <Button asChild className="h-10">
              <Link href="/superadmin/locales/nuevo">Crear local</Link>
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
                  <TableHead>Local</TableHead>
                  <TableHead>NIT</TableHead>
                  <TableHead>Ciudad</TableHead>
                  <TableHead>Contacto</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Apertura</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((local) => (
                  <TableRow key={local.id}>
                    <TableCell className="font-medium">
                      {local.nombre}
                    </TableCell>
                    <TableCell className="text-text-secondary">
                      {local.nit ?? "—"}
                    </TableCell>
                    <TableCell className="text-text-secondary">
                      {local.ciudad ?? "—"}
                    </TableCell>
                    <TableCell className="text-text-secondary">
                      {local.telefono ?? local.email ?? "—"}
                    </TableCell>
                    <TableCell>
                      <EstadoLocalBadge estado={local.estado} />
                    </TableCell>
                    <TableCell className="text-text-secondary">
                      {local.fecha_apertura
                        ? formatBusinessDate(local.fecha_apertura)
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/superadmin/locales/${local.id}`}>
                          Abrir
                        </Link>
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
            basePath="/superadmin/locales"
            params={{ q: params.q, estado: params.estado }}
          />
        </>
      ) : null}
    </div>
  );
}
