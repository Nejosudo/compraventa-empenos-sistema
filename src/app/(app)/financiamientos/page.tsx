import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/pagination";
import { EmptyState, ErrorState } from "@/components/feedback/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  getCarteraFinanciamiento,
  getFinanciamientos,
} from "@/features/financiamientos/queries";
import { requireProfile } from "@/lib/auth/guards";
import { ESTADO_FINANCIAMIENTO_LABELS } from "@/lib/financiamientos/estados";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Financiamientos" };

type SearchParams = Promise<{ page?: string }>;

type Cartera = {
  contratos?: number;
  capital_colocado?: number;
  capital_por_recuperar?: number;
  capital_recuperado?: number;
  intereses_cobrados?: number;
  mora_cobrada?: number;
  mora_pendiente?: number;
  ingresos_periodo?: number;
  cartera_vencida?: number;
  indice_mora?: number;
  aging?: Record<string, number>;
  clientes_en_mora?: Array<{
    cliente_id: string;
    nombre: string;
    telefono: string | null;
    contratos: number;
    saldo_vencido: number;
    dias_mora: number;
  }>;
};

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

export default async function FinanciamientosPage({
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
  const esAdmin = ctx.app.rol === "administrador";

  const [{ rows, count, pageSize, error }, carteraResult] = await Promise.all([
    getFinanciamientos({ page }),
    esAdmin
      ? getCarteraFinanciamiento()
      : Promise.resolve({ cartera: null, error: null }),
  ]);

  const cartera = (carteraResult.cartera ?? {}) as Cartera;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financiamientos"
        description="Ventas a crédito con cuota inicial, cuotas, mora y cartera."
        actions={
          <div className="flex flex-wrap gap-2">
            {esAdmin ? (
              <Button asChild variant="outline" className="h-10">
                <Link href="/financiamientos/planes">Planes</Link>
              </Button>
            ) : null}
            <Button asChild variant="outline" className="h-10">
              <Link href="/financiamientos/simulador">Simulador</Link>
            </Button>
            <Button asChild className="h-10">
              <Link href="/financiamientos/nuevo">Nuevo financiamiento</Link>
            </Button>
          </div>
        }
      />

      {error ? <ErrorState description={error} /> : null}
      {carteraResult.error ? (
        <ErrorState description={carteraResult.error} />
      ) : null}

      {esAdmin ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Indicador
            label="Capital por recuperar"
            value={formatCOP(Number(cartera.capital_por_recuperar ?? 0))}
          />
          <Indicador
            label="Cartera vencida"
            value={formatCOP(Number(cartera.cartera_vencida ?? 0))}
            tone="warning"
          />
          <Indicador
            label="Mora pendiente"
            value={formatCOP(Number(cartera.mora_pendiente ?? 0))}
            tone="warning"
          />
          <Indicador
            label="Índice de mora"
            value={`${(Number(cartera.indice_mora ?? 0) * 100).toFixed(2)}%`}
          />
        </div>
      ) : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay financiamientos"
          description="Registra la primera venta a crédito con cuota inicial."
          action={
            <Button asChild className="h-10">
              <Link href="/financiamientos/nuevo">
                Registrar financiamiento
              </Link>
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
                  <TableHead>Artículo</TableHead>
                  <TableHead>Financiado</TableHead>
                  <TableHead>Saldo capital</TableHead>
                  <TableHead>Cuotas</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((financiamiento) => {
                  const cliente = financiamiento.cliente;
                  const nombre = cliente
                    ? (cliente.razon_social ??
                      [cliente.nombres, cliente.apellidos]
                        .filter(Boolean)
                        .join(" "))
                    : "—";

                  return (
                    <TableRow key={financiamiento.id}>
                      <TableCell className="font-mono text-xs">
                        {financiamiento.numero}
                      </TableCell>
                      <TableCell className="max-w-44 truncate">
                        {nombre}
                      </TableCell>
                      <TableCell className="max-w-52 truncate text-sm">
                        {financiamiento.articulo?.descripcion ?? "—"}
                      </TableCell>
                      <TableCell className="money">
                        {formatCOP(financiamiento.monto_financiado)}
                      </TableCell>
                      <TableCell className="money">
                        {formatCOP(financiamiento.saldo_capital)}
                      </TableCell>
                      <TableCell className="text-xs">
                        {financiamiento.cuotas_pagadas}/
                        {financiamiento.numero_cuotas}
                        {financiamiento.cuotas_vencidas > 0 ? (
                          <span className="text-warning">
                            {" "}
                            · {financiamiento.cuotas_vencidas} vencidas
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <span className="border-border bg-surface-2 rounded-full border px-2 py-0.5 text-xs">
                          {ESTADO_FINANCIAMIENTO_LABELS[
                            financiamiento.estado
                          ] ?? financiamiento.estado}
                        </span>
                        <p className="text-text-muted mt-1 text-[11px]">
                          {formatBusinessDate(financiamiento.fecha_inicio)}
                        </p>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/financiamientos/${financiamiento.id}`}>
                            Abrir
                          </Link>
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
            basePath="/financiamientos"
            params={{}}
          />
        </>
      ) : null}

      {esAdmin && (cartera.clientes_en_mora?.length ?? 0) > 0 ? (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Clientes en mora</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {cartera.clientes_en_mora?.map((cliente) => (
              <div
                key={cliente.cliente_id}
                className="border-border flex flex-wrap items-center justify-between gap-2 border-b py-2 last:border-b-0"
              >
                <div>
                  <p className="font-medium">{cliente.nombre}</p>
                  <p className="text-text-muted text-xs">
                    {cliente.telefono ?? "Sin teléfono"} · {cliente.contratos}{" "}
                    contrato(s) · {cliente.dias_mora} días
                  </p>
                </div>
                <span className="money text-warning">
                  {formatCOP(cliente.saldo_vencido)}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

function Indicador({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "warning";
}) {
  return (
    <div className="border-border bg-card rounded-xl border p-4">
      <p className="text-text-muted text-xs">{label}</p>
      <p
        className={`money mt-1 text-lg font-semibold ${
          tone === "warning" ? "text-warning" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}
