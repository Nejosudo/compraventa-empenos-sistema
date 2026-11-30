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
import { getArticulos, getCategorias } from "@/features/inventario/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatCOP } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inventario" };

type SearchParams = Promise<{
  q?: string;
  estado?: string;
  categoria?: string;
  page?: string;
}>;

function parsePage(value: string | undefined): number {
  const page = Number(value ?? "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

const ESTADOS = [
  "disponible",
  "reservado",
  "en_empeno",
  "en_custodia",
  "financiado",
  "vendido_pendiente_entrega",
  "entregado",
  "devuelto",
  "adjudicado",
  "en_reparacion",
  "dado_de_baja",
] as const;

const ESTADO_LABELS: Record<string, string> = {
  disponible: "Disponible",
  reservado: "Reservado",
  en_empeno: "En empeño",
  en_custodia: "En custodia",
  financiado: "Financiado",
  vendido_pendiente_entrega: "Vendido, sin entrega",
  entregado: "Entregado",
  devuelto: "Devuelto",
  adjudicado: "Adjudicado",
  en_reparacion: "En reparación",
  dado_de_baja: "Dado de baja",
};

export default async function InventarioPage({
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
  const estado = ESTADOS.includes(params.estado as (typeof ESTADOS)[number])
    ? params.estado
    : undefined;

  const [{ rows, count, pageSize, error }, { categorias }] = await Promise.all([
    getArticulos({
      q: params.q,
      estado,
      categoria: params.categoria,
      page,
    }),
    getCategorias(),
  ]);

  const categoriasMap = Object.fromEntries(
    categorias.map((categoria) => [categoria.id, categoria.nombre]),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventario"
        description="Unidades físicas, estado, ubicación y precio del local."
        actions={
          <div className="flex gap-2">
            <Button asChild variant="outline" className="h-10">
              <Link href="/inventario/checklist">Checklists</Link>
            </Button>
            <Button asChild className="h-10">
              <Link href="/inventario/nuevo">Nuevo artículo</Link>
            </Button>
          </div>
        }
      />

      <form className="border-border bg-card grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_180px_200px_auto]">
        <Input
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="Código, descripción, serial o placa"
          className="h-10"
        />
        <select
          name="estado"
          defaultValue={estado ?? ""}
          className="border-input h-10 rounded-lg border bg-transparent px-2.5 text-sm"
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map((item) => (
            <option key={item} value={item}>
              {ESTADO_LABELS[item]}
            </option>
          ))}
        </select>
        <select
          name="categoria"
          defaultValue={params.categoria ?? ""}
          className="border-input h-10 rounded-lg border bg-transparent px-2.5 text-sm"
        >
          <option value="">Todas las categorías</option>
          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
              {categoria.nombre}
            </option>
          ))}
        </select>
        <Button type="submit" className="h-10">
          Buscar
        </Button>
      </form>

      {error ? <ErrorState description={error} /> : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          title="No hay artículos"
          description="Ajusta la búsqueda o registra la primera unidad."
          action={
            <Button asChild className="h-10">
              <Link href="/inventario/nuevo">Registrar artículo</Link>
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
                  <TableHead>Código</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Serial / placa</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Precio</TableHead>
                  <TableHead>Ubicación</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((articulo) => (
                  <TableRow key={articulo.id}>
                    <TableCell className="font-mono text-xs">
                      {articulo.codigo_interno}
                    </TableCell>
                    <TableCell className="max-w-64 truncate font-medium">
                      {articulo.descripcion}
                    </TableCell>
                    <TableCell className="text-text-secondary text-xs">
                      {categoriasMap[articulo.categoria_id] ?? "—"}
                    </TableCell>
                    <TableCell className="text-text-secondary font-mono text-xs">
                      {articulo.placa ?? articulo.serial ?? "—"}
                    </TableCell>
                    <TableCell>
                      <span className="border-border bg-surface-2 rounded-full border px-2 py-0.5 text-xs">
                        {ESTADO_LABELS[articulo.estado] ?? articulo.estado}
                      </span>
                    </TableCell>
                    <TableCell className="money">
                      {formatCOP(articulo.precio_venta)}
                    </TableCell>
                    <TableCell className="text-text-secondary">
                      {articulo.ubicacion ?? "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/inventario/${articulo.id}`}>Abrir</Link>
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
            basePath="/inventario"
            params={{ q: params.q, estado, categoria: params.categoria }}
          />
        </>
      ) : null}
    </div>
  );
}
