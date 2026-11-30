"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCompraAction } from "@/features/compras/actions";
import type {
  ArticuloComprable,
  ClienteOpcion,
} from "@/features/compras/queries";
import type { CategoriaItem } from "@/features/inventario/queries";
import { initialActionState } from "@/lib/action-state";
import { METODOS_PAGO, METODO_PAGO_LABELS } from "@/lib/pagos";

const HOY = new Date().toISOString().slice(0, 10);

export function CompraForm({
  clientes,
  categorias,
  articulos,
}: {
  clientes: ClienteOpcion[];
  categorias: CategoriaItem[];
  articulos: ArticuloComprable[];
}) {
  const [state, formAction, pending] = useActionState(
    createCompraAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [modo, setModo] = useState<"nuevo" | "existente">("nuevo");

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      <input type="hidden" name="modo" value={modo} />

      <div className="border-border bg-surface-2 flex flex-wrap gap-2 rounded-lg border p-2 text-sm">
        <button
          type="button"
          onClick={() => setModo("nuevo")}
          className={`rounded-md px-3 py-1.5 ${modo === "nuevo" ? "bg-primary text-primary-foreground" : "text-text-secondary"}`}
        >
          Crear artículo nuevo
        </button>
        <button
          type="button"
          onClick={() => setModo("existente")}
          className={`rounded-md px-3 py-1.5 ${modo === "existente" ? "bg-primary text-primary-foreground" : "text-text-secondary"}`}
        >
          Vincular artículo existente
        </button>
      </div>

      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos registrar la compra</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-sm font-semibold">Vendedor y pago</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="compra_cliente">Vendedor</Label>
            <select
              id="compra_cliente"
              name="cliente_id"
              required
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              <option value="">Selecciona un cliente</option>
              {clientes.map((cliente) => {
                const nombre =
                  cliente.razon_social ??
                  [cliente.nombres, cliente.apellidos]
                    .filter(Boolean)
                    .join(" ");
                return (
                  <option key={cliente.id} value={cliente.id}>
                    {cliente.documento} · {nombre || "Sin nombre"}
                  </option>
                );
              })}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="precio_compra">Precio de compra</Label>
            <Input
              id="precio_compra"
              name="precio_compra"
              type="number"
              min={0.01}
              step="0.01"
              required
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_metodo">Método de pago</Label>
            <select
              id="compra_metodo"
              name="metodo_pago"
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              {METODOS_PAGO.map((metodo) => (
                <option key={metodo} value={metodo}>
                  {METODO_PAGO_LABELS[metodo]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_referencia">Referencia</Label>
            <Input id="compra_referencia" name="referencia" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_fecha">Fecha efectiva</Label>
            <Input
              id="compra_fecha"
              name="fecha_ingreso"
              type="date"
              defaultValue={HOY}
              className="h-10"
            />
          </div>
        </div>
      </section>

      {modo === "nuevo" ? (
        <section className="space-y-4 border-t border-border pt-5">
          <h2 className="text-sm font-semibold">Artículo nuevo</h2>
          <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="compra_categoria">Categoría</Label>
            <select
              id="compra_categoria"
              name="categoria_id"
              required
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                  {categoria.requiere_placa ? " · requiere placa" : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="compra_descripcion">Descripción</Label>
            <Input
              id="compra_descripcion"
              name="descripcion"
              required
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_marca">Marca</Label>
            <Input id="compra_marca" name="marca" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_modelo">Modelo</Label>
            <Input id="compra_modelo" name="modelo" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_linea">Línea</Label>
            <Input id="compra_linea" name="linea" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_anio">Año</Label>
            <Input
              id="compra_anio"
              name="anio"
              type="number"
              min={1900}
              max={2100}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_color">Color</Label>
            <Input id="compra_color" name="color" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_condicion">Condición</Label>
            <select
              id="compra_condicion"
              name="condicion"
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              <option value="usado">Usado</option>
              <option value="nuevo">Nuevo</option>
              <option value="reparado">Reparado</option>
              <option value="para_repuestos">Para repuestos</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_serial">Serial</Label>
            <Input id="compra_serial" name="serial" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_placa">Placa</Label>
            <Input
              id="compra_placa"
              name="placa"
              className="h-10 uppercase"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_ubicacion">Ubicación</Label>
            <Input id="compra_ubicacion" name="ubicacion" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_avaluo">Valor de avalúo</Label>
            <Input
              id="compra_avaluo"
              name="valor_avaluo"
              type="number"
              min={0}
              step="0.01"
              defaultValue={0}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_precio_venta">Precio de venta</Label>
            <Input
              id="compra_precio_venta"
              name="precio_venta"
              type="number"
              min={0}
              step="0.01"
              defaultValue={0}
              className="h-10"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="compra_obs_articulo">Observaciones del artículo</Label>
            <textarea
              id="compra_obs_articulo"
              name="observaciones"
              rows={2}
              className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
            />
          </div>
        </div>
        </section>
      ) : (
        <section className="space-y-4 border-t border-border pt-5">
          <h2 className="text-sm font-semibold">Artículo existente</h2>
          <div className="space-y-2">
            <Label htmlFor="compra_articulo">Artículo de carga inicial</Label>
            <select
              id="compra_articulo"
              name="articulo_id"
              required
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              <option value="">Selecciona un artículo</option>
              {articulos.map((articulo) => (
                <option key={articulo.id} value={articulo.id}>
                  {articulo.codigo_interno} · {articulo.descripcion}
                  {articulo.serial ? ` · ${articulo.serial}` : ""}
                  {articulo.placa ? ` · ${articulo.placa}` : ""}
                </option>
              ))}
            </select>
            <p className="text-text-muted text-xs">
              Solo aparecen artículos propios disponibles, sin compra confirmada
              y sin operaciones activas. La compra actualiza su costo y kárdex.
            </p>
          </div>
        </section>
      )}

      <section className="space-y-4 border-t border-border pt-5">
        <h2 className="text-sm font-semibold">Traspaso (si aplica)</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="con_traspaso" value="true" />
            La compra incluye traspaso
          </label>
          <div className="space-y-2">
            <Label htmlFor="compra_costo_traspaso">Costo de traspaso asumido</Label>
            <Input
              id="compra_costo_traspaso"
              name="costo_traspaso"
              type="number"
              min={0}
              step="0.01"
              defaultValue={0}
              className="h-10"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="compra_nota_traspaso">Nota de traspaso</Label>
            <Input
              id="compra_nota_traspaso"
              name="nota_traspaso"
              className="h-10"
            />
          </div>
        </div>
      </section>

      {modo === "nuevo" ? (
        <section className="space-y-4 border-t border-border pt-5">
          <h2 className="text-sm font-semibold">Vehículo (si aplica)</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="compra_veh_tipo">Tipo</Label>
            <select
              id="compra_veh_tipo"
              name="vehiculo_tipo"
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              <option value="">No aplica</option>
              <option value="carro">Carro</option>
              <option value="moto">Moto</option>
              <option value="otro">Otro</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_veh_motor">Motor</Label>
            <Input id="compra_veh_motor" name="vehiculo_motor" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_veh_chasis">Chasis</Label>
            <Input id="compra_veh_chasis" name="vehiculo_chasis" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_veh_cilindraje">Cilindraje</Label>
            <Input
              id="compra_veh_cilindraje"
              name="vehiculo_cilindraje"
              type="number"
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_veh_soat">SOAT vence</Label>
            <Input id="compra_veh_soat" name="vehiculo_soat" type="date" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_veh_tecno">Tecnomecánica vence</Label>
            <Input
              id="compra_veh_tecno"
              name="vehiculo_tecnomecanica"
              type="date"
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_veh_propietario">Propietario registral</Label>
            <Input
              id="compra_veh_propietario"
              name="vehiculo_propietario"
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compra_veh_documento">Documento propietario</Label>
            <Input
              id="compra_veh_documento"
              name="vehiculo_documento"
              className="h-10"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="compra_veh_limitaciones">Limitaciones / prenda</Label>
            <Input
              id="compra_veh_limitaciones"
              name="vehiculo_limitaciones"
              className="h-10"
            />
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" name="vehiculo_prenda" value="true" />
            Tiene prenda
          </label>
        </div>
        </section>
      ) : null}

      <section className="space-y-2 border-t border-border pt-5">
        <Label htmlFor="compra_observaciones">Observaciones de la compra</Label>
        <textarea
          id="compra_observaciones"
          name="observaciones_compra"
          rows={2}
          className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
        />
      </section>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar compra
      </Button>
    </form>
  );
}
