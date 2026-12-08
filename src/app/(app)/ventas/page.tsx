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
import { getVentas } from "@/features/ventas/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ventas" };

type SearchParams = Promise<{ q?: string; page?: string }>;

const ESTADO_LABELS: Record<string, string> = {
  confirmada: "Confirmada",
  pagada: "Pagada",
  anulada: "Anulada",
  devuelta: "Devuelta",
};

const ENTREGA_LABELS: Record<string, string> = {
  pendiente: "Pendiente de entrega",
  entregada: "Entregada",
  incidencia: "Incidencia",
  anulada: "Anulada",
};

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

export default async function VentasPage({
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
  const { rows, count, pageSize, error } = await getVentas({
    q: params.q,
    page,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ventas"
        description="Ventas de contado, pagos, factura interna y entrega."
        actions={
          <Button asChild className="h-10">
            <Link href="/ventas/nuevo">Nueva venta</Link>
          </Button>
        }
      />

      <form className="border-border bg-card grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_auto]">
        <Input
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="Número de venta"
          className="h-10"
        />
        <Button type="submit" className="h-10">
          Buscar
        </Button>
      </form>

      {error ? <ErrorState description={error} /> : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay ventas"
          description="Registra la primera venta de un artículo disponible."
          action={
            <Button asChild className="h-10">
              <Link href="/ventas/nuevo">Registrar venta</Link>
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
                  <TableHead>Cliente</TableHead>
                  <TableHead>Artículo</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Entrega</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((venta) => {
                  const cliente = venta.cliente;
                  const nombre = cliente
                    ? (cliente.razon_social ??
                      [cliente.nombres, cliente.apellidos]
                        .filter(Boolean)
                        .join(" "))
                    : "—";

                  return (
                    <TableRow key={venta.id}>
                      <TableCell className="font-mono text-xs">
                        {venta.numero}
                      </TableCell>
                      <TableCell className="max-w-48 truncate">
                        {nombre}
                      </TableCell>
                      <TableCell className="max-w-56 truncate text-sm">
                        {venta.articulo?.descripcion ?? "—"}
                      </TableCell>
                      <TableCell className="money">
                        {formatCOP(venta.total)}
                      </TableCell>
                      <TableCell className="text-text-secondary text-xs">
                        {formatBusinessDate(venta.fecha_efectiva)}
                      </TableCell>
                      <TableCell>
                        <span className="border-border bg-surface-2 rounded-full border px-2 py-0.5 text-xs">
                          {ESTADO_LABELS[venta.estado] ?? venta.estado}
                        </span>
                      </TableCell>
                      <TableCell className="text-text-secondary text-xs">
                        {ENTREGA_LABELS[venta.estado_entrega] ??
                          venta.estado_entrega}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/ventas/${venta.id}`}>Abrir</Link>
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
            basePath="/ventas"
            params={{ q: params.q }}
          />
        </>
      ) : null}
    </div>
  );
}
