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
import { getReservas } from "@/features/reservas/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reservas" };

type SearchParams = Promise<{ page?: string }>;

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

const ESTADO_LABELS: Record<string, string> = {
  activa: "Activa",
  convertida: "Convertida",
  vencida: "Vencida",
  cancelada: "Cancelada",
};

export default async function ReservasPage({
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
  const { rows, count, pageSize, error } = await getReservas({ page });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reservas"
        description="Artículos apartados con abono, vencimiento y conversión a venta."
        actions={
          <Button asChild className="h-10">
            <Link href="/reservas/nuevo">Nueva reserva</Link>
          </Button>
        }
      />

      {error ? <ErrorState description={error} /> : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay reservas"
          description="Crea una reserva para apartar un artículo disponible."
          action={
            <Button asChild className="h-10">
              <Link href="/reservas/nuevo">Crear reserva</Link>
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
                  <TableHead>Cliente</TableHead>
                  <TableHead>Artículo</TableHead>
                  <TableHead>Abono</TableHead>
                  <TableHead>Límite</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Verificación</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((reserva) => {
                  const cliente = reserva.cliente;
                  const nombre = cliente
                    ? (cliente.razon_social ??
                      [cliente.nombres, cliente.apellidos]
                        .filter(Boolean)
                        .join(" "))
                    : "—";

                  return (
                    <TableRow key={reserva.id}>
                      <TableCell className="max-w-44 truncate">
                        {nombre}
                      </TableCell>
                      <TableCell className="max-w-56 truncate text-sm">
                        {reserva.articulo?.descripcion ?? "—"}
                      </TableCell>
                      <TableCell className="money">
                        {formatCOP(reserva.monto_abono)}
                      </TableCell>
                      <TableCell className="text-text-secondary text-xs">
                        {formatBusinessDate(reserva.fecha_limite)}
                      </TableCell>
                      <TableCell>
                        <span className="border-border bg-surface-2 rounded-full border px-2 py-0.5 text-xs">
                          {ESTADO_LABELS[reserva.estado] ?? reserva.estado}
                        </span>
                      </TableCell>
                      <TableCell className="text-text-secondary text-xs">
                        {reserva.estado_verificacion}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/reservas/${reserva.id}`}>Abrir</Link>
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
            basePath="/reservas"
            params={{}}
          />
        </>
      ) : null}
    </div>
  );
}
