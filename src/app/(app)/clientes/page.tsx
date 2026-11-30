import Link from "next/link";
import { notFound } from "next/navigation";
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
import { getClientes } from "@/features/clientes/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate } from "@/lib/dates";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clientes" };

type SearchParams = Promise<{
  q?: string;
  estado?: string;
  page?: string;
}>;

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

const ESTADO_STYLES: Record<string, string> = {
  activo: "border-success-border bg-success-surface text-success",
  inactivo: "border-neutral-border bg-neutral-surface text-neutral",
  bloqueado: "border-danger-border bg-danger-surface text-danger",
};

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    notFound();
  }

  const params = await searchParams;
  const page = parsePage(params.page);
  const estado =
    params.estado === "activo" ||
    params.estado === "inactivo" ||
    params.estado === "bloqueado"
      ? params.estado
      : undefined;

  const { rows, count, pageSize, error } = await getClientes({
    q: params.q,
    estado,
    page,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clientes"
        description="Personas y empresas que participan en las operaciones del local."
        actions={
          <Button asChild className="h-10">
            <Link href="/clientes/nuevo">Nuevo cliente</Link>
          </Button>
        }
      />

      <form className="border-border bg-card grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_180px_auto]">
        <Input
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="Documento, nombre, teléfono o correo"
          className="h-10"
        />
        <select
          name="estado"
          defaultValue={estado ?? ""}
          className="border-input h-10 rounded-lg border bg-transparent px-2.5 text-sm"
        >
          <option value="">Todos los estados</option>
          <option value="activo">Activos</option>
          <option value="inactivo">Inactivos</option>
          <option value="bloqueado">Bloqueados</option>
        </select>
        <Button type="submit" className="h-10">
          Buscar
        </Button>
      </form>

      {error ? <ErrorState description={error} /> : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay clientes"
          description="Ajusta la búsqueda o registra el primer cliente."
          action={
            <Button asChild className="h-10">
              <Link href="/clientes/nuevo">Registrar cliente</Link>
            </Button>
          }
        />
      ) : null}

      {rows.length > 0 ? (
        <>
          <div className="border-border bg-card overflow-x-auto rounded-xl border">
            <Table className="min-w-[760px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Documento</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Teléfono</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Alta</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((cliente) => {
                  const nombre =
                    cliente.razon_social ??
                    [cliente.nombres, cliente.apellidos]
                      .filter(Boolean)
                      .join(" ");

                  return (
                    <TableRow key={cliente.id}>
                      <TableCell className="text-text-secondary font-mono text-xs">
                        {cliente.tipo_documento} {cliente.documento}
                      </TableCell>
                      <TableCell className="font-medium">{nombre}</TableCell>
                      <TableCell className="text-text-secondary">
                        {cliente.telefono ?? "—"}
                      </TableCell>
                      <TableCell className="text-text-secondary capitalize">
                        {cliente.tipo_cliente}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${ESTADO_STYLES[cliente.estado] ?? ESTADO_STYLES.inactivo}`}
                        >
                          {cliente.estado}
                        </span>
                      </TableCell>
                      <TableCell className="text-text-secondary text-xs">
                        {formatBusinessDate(cliente.created_at)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/clientes/${cliente.id}`}>Abrir</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          <Pagination
            page={page}
            pageSize={pageSize}
            count={count}
            basePath="/clientes"
            params={{ q: params.q, estado }}
          />
        </>
      ) : null}
    </div>
  );
}
