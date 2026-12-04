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
import { getContratos } from "@/features/contratos/queries";
import { requireProfile } from "@/lib/auth/guards";
import { tituloContrato } from "@/lib/contratos/variables";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contratos" };

type SearchParams = Promise<{ page?: string; q?: string }>;

const ESTADO_LABELS: Record<string, string> = {
  generando: "Generando",
  emitido: "Emitido",
  anulado: "Anulado",
};

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

export default async function ContratosPage({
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
  const { rows, count, pageSize, error } = await getContratos({ page, q });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contratos"
        description="Contratos emitidos, PDF oficial, reimpresión y anulación."
        actions={
          ctx.app.rol === "administrador" ? (
            <Button asChild variant="outline" className="h-10">
              <Link href="/configuracion/plantillas">Plantillas</Link>
            </Button>
          ) : null
        }
      />

      <form className="border-border bg-card flex flex-wrap items-end gap-3 rounded-xl border p-4">
        <div className="min-w-56 flex-1 space-y-1">
          <label htmlFor="q" className="text-text-muted text-xs">
            Número de contrato
          </label>
          <Input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="CON000001"
            className="h-10"
          />
        </div>
        <Button type="submit" className="h-10">
          Buscar
        </Button>
      </form>

      {error ? <ErrorState description={error} /> : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay contratos"
          description="Genera un contrato desde un empeño, venta, compra, financiamiento o ahorro."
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
                  <TableHead>Valor</TableHead>
                  <TableHead>Plantilla</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((contrato) => {
                  const cliente = contrato.cliente;
                  const nombre = cliente
                    ? (cliente.razon_social ??
                      [cliente.nombres, cliente.apellidos]
                        .filter(Boolean)
                        .join(" "))
                    : "—";

                  return (
                    <TableRow key={contrato.id}>
                      <TableCell className="font-mono text-xs">
                        {contrato.numero}
                      </TableCell>
                      <TableCell className="text-xs">
                        {tituloContrato(contrato.tipo)}
                      </TableCell>
                      <TableCell className="max-w-44 truncate">
                        {nombre}
                      </TableCell>
                      <TableCell className="money">
                        {formatCOP(contrato.valor)}
                      </TableCell>
                      <TableCell className="max-w-44 truncate text-xs">
                        {contrato.plantilla_nombre} v{contrato.plantilla_version}
                      </TableCell>
                      <TableCell className="text-xs">
                        {formatBusinessDate(contrato.created_at)}
                      </TableCell>
                      <TableCell>
                        <span className="border-border bg-surface-2 rounded-full border px-2 py-0.5 text-xs">
                          {ESTADO_LABELS[contrato.estado] ?? contrato.estado}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/contratos/${contrato.id}`}>Abrir</Link>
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
            basePath="/contratos"
            params={q ? { q } : {}}
          />
        </>
      ) : null}
    </div>
  );
}
