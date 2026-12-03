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
import { getAhorros } from "@/features/ahorros/queries";
import { getDashboard } from "@/features/reportes/queries";
import { requireProfile } from "@/lib/auth/guards";
import { ESTADO_AHORRO_LABELS } from "@/lib/ahorros/estados";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ahorros" };

type SearchParams = Promise<{ page?: string }>;

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

export default async function AhorrosPage({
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
  const [{ rows, count, pageSize, error }, { data: dashboard }] =
    await Promise.all([getAhorros({ page }), getDashboard()]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ahorros"
        description="Planes programados, pasivo, avance y conversión a compra."
        actions={
          <Button asChild className="h-10">
            <Link href="/ahorros/nuevo">Nuevo plan</Link>
          </Button>
        }
      />

      {error ? <ErrorState description={error} /> : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Indicador
          label="Planes activos"
          value={String(dashboard?.ahorros_activos ?? 0)}
        />
        <Indicador
          label="Pasivo de ahorro"
          value={formatCOP(dashboard?.ahorro_saldo ?? 0)}
        />
        <Indicador label="Planes mostrados" value={String(count)} />
        <Indicador
          label="Aplicados en página"
          value={String(rows.filter((row) => row.estado === "aplicado").length)}
        />
      </div>

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay planes de ahorro"
          description="Crea el primer plan programado para un cliente."
          action={
            <Button asChild className="h-10">
              <Link href="/ahorros/nuevo">Crear plan</Link>
            </Button>
          }
        />
      ) : null}

      {rows.length > 0 ? (
        <>
          <div className="border-border bg-card overflow-x-auto rounded-xl border">
            <Table className="min-w-[960px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Número</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Meta</TableHead>
                  <TableHead>Saldo</TableHead>
                  <TableHead>Avance</TableHead>
                  <TableHead>Cuota</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((plan) => {
                  const cliente = plan.cliente;
                  const nombre = cliente
                    ? (cliente.razon_social ??
                      [cliente.nombres, cliente.apellidos]
                        .filter(Boolean)
                        .join(" "))
                    : "—";
                  const avance =
                    plan.meta_monto > 0
                      ? (plan.saldo_actual / plan.meta_monto) * 100
                      : 0;

                  return (
                    <TableRow key={plan.id}>
                      <TableCell className="font-mono text-xs">
                        {plan.numero}
                      </TableCell>
                      <TableCell className="max-w-44 truncate">
                        {nombre}
                      </TableCell>
                      <TableCell className="money">
                        {formatCOP(plan.meta_monto)}
                      </TableCell>
                      <TableCell className="money">
                        {formatCOP(plan.saldo_actual)}
                      </TableCell>
                      <TableCell className="text-xs">
                        {avance.toFixed(1)}%
                      </TableCell>
                      <TableCell className="money">
                        {formatCOP(plan.cuota)}
                      </TableCell>
                      <TableCell>
                        <span className="border-border bg-surface-2 rounded-full border px-2 py-0.5 text-xs">
                          {ESTADO_AHORRO_LABELS[plan.estado] ?? plan.estado}
                        </span>
                        <p className="text-text-muted mt-1 text-[11px]">
                          Meta {formatBusinessDate(plan.fecha_estimada_meta)}
                        </p>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/ahorros/${plan.id}`}>Abrir</Link>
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
            basePath="/ahorros"
            params={{}}
          />
        </>
      ) : null}
    </div>
  );
}

function Indicador({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border bg-card rounded-xl border p-4">
      <p className="text-text-muted text-xs">{label}</p>
      <p className="money mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}
