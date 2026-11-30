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
import { getCompras } from "@/features/compras/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Compras" };

type SearchParams = Promise<{ q?: string; page?: string }>;

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

export default async function ComprasPage({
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
  const { rows, count, pageSize, error } = await getCompras({
    q: params.q,
    page,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Compras"
        description="Adquisiciones del local con su entrada de inventario y egreso."
        actions={
          <Button asChild className="h-10">
            <Link href="/compras/nuevo">Nueva compra</Link>
          </Button>
        }
      />

      <form className="border-border bg-card grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_auto]">
        <Input
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="Número de compra"
          className="h-10"
        />
        <Button type="submit" className="h-10">
          Buscar
        </Button>
      </form>

      {error ? <ErrorState description={error} /> : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay compras"
          description="Registra la primera compra para alimentar el inventario."
          action={
            <Button asChild className="h-10">
              <Link href="/compras/nuevo">Registrar compra</Link>
            </Button>
          }
        />
      ) : null}

      {rows.length > 0 ? (
        <>
          <div className="border-border bg-card overflow-x-auto rounded-xl border">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Número</TableHead>
                  <TableHead>Vendedor</TableHead>
                  <TableHead>Artículo</TableHead>
                  <TableHead>Precio</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Traspaso</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((compra) => {
                  const cliente = compra.cliente;
                  const nombre = cliente
                    ? (cliente.razon_social ??
                      [cliente.nombres, cliente.apellidos]
                        .filter(Boolean)
                        .join(" "))
                    : "—";

                  return (
                    <TableRow key={compra.id}>
                      <TableCell className="font-mono text-xs">
                        {compra.numero}
                      </TableCell>
                      <TableCell className="max-w-48 truncate">
                        {nombre}
                      </TableCell>
                      <TableCell className="max-w-56 truncate text-sm">
                        {compra.articulo?.descripcion ?? "—"}
                      </TableCell>
                      <TableCell className="money">
                        {formatCOP(compra.precio_compra)}
                      </TableCell>
                      <TableCell className="text-text-secondary text-xs">
                        {formatBusinessDate(compra.fecha_efectiva)}
                      </TableCell>
                      <TableCell className="text-text-secondary text-xs">
                        {compra.con_traspaso ? "Con traspaso" : "Sin traspaso"}
                      </TableCell>
                      <TableCell>
                        <span className="border-border bg-surface-2 rounded-full border px-2 py-0.5 text-xs capitalize">
                          {compra.estado}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/compras/${compra.id}`}>Abrir</Link>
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
            basePath="/compras"
            params={{ q: params.q }}
          />
        </>
      ) : null}
    </div>
  );
}
