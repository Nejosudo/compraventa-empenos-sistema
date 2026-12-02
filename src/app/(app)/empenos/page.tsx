import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/pagination";
import { EmptyState, ErrorState } from "@/components/feedback/states";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getEmpenos } from "@/features/empenos/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Empeños" };

type SearchParams = Promise<{ page?: string }>;

const ESTADO_LABELS: Record<string, string> = {
  activo: "Activo",
  proximo: "Próximo a vencer",
  vencido: "Vencido",
  en_recuperacion: "En recuperación",
  rescatado: "Rescatado",
  adjudicado: "Adjudicado",
  anulado: "Anulado",
};

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

export default async function EmpenosPage({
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
  const { rows, count, pageSize, error } = await getEmpenos({ page });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Empeños"
        description="Garantías en custodia, saldos, vencimientos y rescates."
        actions={
          <div className="flex gap-2">
            {ctx.app.rol === "administrador" ? (
              <Button asChild variant="outline" className="h-10">
                <Link href="/empenos/planes">Planes</Link>
              </Button>
            ) : null}
            <Button asChild className="h-10">
              <Link href="/empenos/nuevo">Nuevo empeño</Link>
            </Button>
          </div>
        }
      />

      {error ? <ErrorState description={error} /> : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay empeños"
          description="Registra el primer empeño con una garantía."
          action={
            <Button asChild className="h-10">
              <Link href="/empenos/nuevo">Registrar empeño</Link>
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
                  <TableHead>Capital</TableHead>
                  <TableHead>Vence</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((empeno) => {
                  const cliente = empeno.cliente;
                  const nombre = cliente
                    ? (cliente.razon_social ??
                      [cliente.nombres, cliente.apellidos]
                        .filter(Boolean)
                        .join(" "))
                    : "—";

                  return (
                    <TableRow key={empeno.id}>
                      <TableCell className="font-mono text-xs">
                        {empeno.numero}
                      </TableCell>
                      <TableCell className="max-w-44 truncate">
                        {nombre}
                      </TableCell>
                      <TableCell className="max-w-52 truncate text-sm">
                        {empeno.articulo?.descripcion ?? "—"}
                      </TableCell>
                      <TableCell className="money">
                        {formatCOP(empeno.saldo_capital_cache)}
                      </TableCell>
                      <TableCell className="text-text-secondary text-xs">
                        {formatBusinessDate(empeno.fecha_vencimiento)}
                      </TableCell>
                      <TableCell>
                        <span className="border-border bg-surface-2 rounded-full border px-2 py-0.5 text-xs">
                          {ESTADO_LABELS[empeno.estado] ?? empeno.estado}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/empenos/${empeno.id}`}>Abrir</Link>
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
            basePath="/empenos"
            params={{}}
          />
        </>
      ) : null}
    </div>
  );
}
