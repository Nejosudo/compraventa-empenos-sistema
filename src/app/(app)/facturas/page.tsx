import Link from "next/link";
import { notFound } from "next/navigation";

import { EmptyState, ErrorState } from "@/components/feedback/states";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/pagination";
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
import { getFacturas } from "@/features/facturas/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Facturas y recibos" };

type SearchParams = Promise<{
  page?: string;
  q?: string;
  tipo?: string;
  desde?: string;
  hasta?: string;
}>;

const TIPO_LABELS: Record<string, string> = {
  venta: "Factura",
  pago: "Recibo",
  empeno: "Empeño",
  financiamiento: "Financiamiento",
  ahorro: "Ahorro",
};

const ESTADO_LABELS: Record<string, string> = {
  borrador: "Borrador",
  emitida: "Emitida",
  anulada: "Anulada",
};

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

export default async function FacturasPage({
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
  const q = params.q?.trim() ?? "";
  const tipo =
    params.tipo === "factura" || params.tipo === "recibo" ? params.tipo : "";
  const desde = params.desde?.trim() ?? "";
  const hasta = params.hasta?.trim() ?? "";
  const { rows, count, pageSize, error } = await getFacturas({
    page,
    q,
    tipo,
    desde: desde || undefined,
    hasta: hasta || undefined,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Facturas y recibos"
        description="Documentos internos con PDF, snapshot y reimpresión auditada."
      />

      <form className="border-border bg-card flex flex-wrap items-end gap-3 rounded-xl border p-4">
        <div className="min-w-56 flex-1 space-y-1">
          <label htmlFor="q" className="text-text-muted text-xs">
            Número
          </label>
          <Input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="FV-2026-000001 o RC-2026-000001"
            className="h-10"
          />
        </div>
        <div className="w-36 space-y-1">
          <label htmlFor="desde" className="text-text-muted text-xs">
            Desde
          </label>
          <Input id="desde" name="desde" type="date" defaultValue={desde} className="h-10" />
        </div>
        <div className="w-36 space-y-1">
          <label htmlFor="hasta" className="text-text-muted text-xs">
            Hasta
          </label>
          <Input id="hasta" name="hasta" type="date" defaultValue={hasta} className="h-10" />
        </div>
        <div className="w-40 space-y-1">
          <label htmlFor="tipo" className="text-text-muted text-xs">
            Tipo
          </label>
          <select
            id="tipo"
            name="tipo"
            defaultValue={tipo}
            className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
          >
            <option value="">Todos</option>
            <option value="factura">Facturas</option>
            <option value="recibo">Recibos</option>
          </select>
        </div>
        <Button type="submit" className="h-10">
          Buscar
        </Button>
      </form>

      {error ? <ErrorState description={error} /> : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay documentos"
          description="Las facturas se generan al vender y los recibos desde cada pago."
        />
      ) : null}

      {rows.length > 0 ? (
        <>
          <div className="border-border bg-card overflow-x-auto rounded-xl border">
            <Table className="min-w-[920px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Número</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Operación</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((fila) => (
                  <TableRow key={fila.id}>
                    <TableCell className="font-mono text-xs">
                      {fila.numero}
                    </TableCell>
                    <TableCell className="text-xs">
                      {TIPO_LABELS[fila.tipo] ?? fila.tipo}
                    </TableCell>
                    <TableCell className="max-w-44 truncate">
                      {fila.clienteNombre}
                    </TableCell>
                    <TableCell className="text-xs">
                      {fila.operacionNumero ?? "—"}
                    </TableCell>
                    <TableCell className="money">
                      {formatCOP(fila.total)}
                    </TableCell>
                    <TableCell className="text-xs">
                      {formatBusinessDate(fila.fecha_efectiva)}
                    </TableCell>
                    <TableCell>
                      <span className="border-border bg-surface-2 rounded-full border px-2 py-0.5 text-xs">
                        {ESTADO_LABELS[fila.estado] ?? fila.estado}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/facturas/${fila.id}`}>Abrir</Link>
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
            basePath="/facturas"
            params={{
              ...(q ? { q } : {}),
              ...(tipo ? { tipo } : {}),
              ...(desde ? { desde } : {}),
              ...(hasta ? { hasta } : {}),
            }}
          />
        </>
      ) : null}
    </div>
  );
}
