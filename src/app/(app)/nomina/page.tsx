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
import { AnularPagoNominaForm } from "@/features/nomina/components/nomina-forms";
import { getNominaPagos } from "@/features/nomina/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nómina" };

type SearchParams = Promise<{ page?: string }>;

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

export default async function NominaPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    notFound();
  }

  const params = await searchParams;
  const page = parsePage(params.page);
  const { rows, count, pageSize, error } = await getNominaPagos({ page });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nómina"
        description="Pagos de nómina con conceptos y egreso de caja."
        actions={
          <div className="flex gap-2">
            <Button asChild variant="outline" className="h-10">
              <Link href="/nomina/trabajadores">Trabajadores</Link>
            </Button>
            <Button asChild className="h-10">
              <Link href="/nomina/pagos/nuevo">Nuevo pago</Link>
            </Button>
          </div>
        }
      />

      {error ? <ErrorState description={error} /> : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay pagos de nómina"
          description="Registra un trabajador y su primer pago."
          action={
            <Button asChild className="h-10">
              <Link href="/nomina/trabajadores">Crear trabajador</Link>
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
                  <TableHead>Trabajador</TableHead>
                  <TableHead>Período</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Método</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((pago) => (
                  <TableRow key={pago.id}>
                    <TableCell className="font-medium">
                      {pago.trabajador_nombre}
                    </TableCell>
                    <TableCell className="text-text-secondary text-xs">
                      {formatBusinessDate(pago.periodo_inicio)} —{" "}
                      {formatBusinessDate(pago.periodo_fin)}
                    </TableCell>
                    <TableCell className="text-text-secondary text-xs">
                      {formatBusinessDate(pago.fecha_efectiva)}
                    </TableCell>
                    <TableCell className="money">
                      {formatCOP(pago.monto_total)}
                    </TableCell>
                    <TableCell className="text-text-secondary text-xs">
                      {pago.metodo_pago}
                    </TableCell>
                    <TableCell>
                      <span className="border-border bg-surface-2 rounded-full border px-2 py-0.5 text-xs">
                        {pago.estado}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {pago.estado === "pagado" ? (
                        <AnularPagoNominaForm pagoId={pago.id} />
                      ) : null}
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
            basePath="/nomina"
            params={{}}
          />
        </>
      ) : null}
    </div>
  );
}
