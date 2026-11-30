"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createArticuloAction } from "@/features/inventario/actions";
import type { CategoriaItem } from "@/features/inventario/queries";
import { initialActionState } from "@/lib/action-state";

const HOY = new Date().toISOString().slice(0, 10);

export function ArticuloForm({ categorias }: { categorias: CategoriaItem[] }) {
  const [state, formAction, pending] = useActionState(
    createArticuloAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-6" noValidate>
      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos crear el artículo</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-sm font-semibold">Clasificación</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="categoria_id">Categoría</Label>
            <select
              id="categoria_id"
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
            <Label htmlFor="descripcion">Descripción</Label>
            <Input id="descripcion" name="descripcion" required className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="marca">Marca</Label>
            <Input id="marca" name="marca" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="modelo">Modelo</Label>
            <Input id="modelo" name="modelo" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="linea">Línea</Label>
            <Input id="linea" name="linea" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="anio">Año</Label>
            <Input id="anio" name="anio" type="number" min={1900} max={2100} className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="color">Color</Label>
            <Input id="color" name="color" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="condicion">Condición</Label>
            <select
              id="condicion"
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
            <Label htmlFor="serial">Serial</Label>
            <Input id="serial" name="serial" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="placa">Placa</Label>
            <Input id="placa" name="placa" className="h-10 uppercase" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ubicacion">Ubicación</Label>
            <Input id="ubicacion" name="ubicacion" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fecha_ingreso">Fecha de ingreso</Label>
            <Input
              id="fecha_ingreso"
              name="fecha_ingreso"
              type="date"
              defaultValue={HOY}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="valor_avaluo">Valor de avalúo</Label>
            <Input
              id="valor_avaluo"
              name="valor_avaluo"
              type="number"
              min={0}
              step="0.01"
              defaultValue={0}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="precio_venta">Precio de venta</Label>
            <Input
              id="precio_venta"
              name="precio_venta"
              type="number"
              min={0}
              step="0.01"
              defaultValue={0}
              className="h-10"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="observaciones">Observaciones</Label>
            <textarea
              id="observaciones"
              name="observaciones"
              rows={2}
              className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
            />
          </div>
        </div>
      </section>

      <section className="space-y-4 border-t border-border pt-5">
        <h2 className="text-sm font-semibold">Vehículo (si aplica)</h2>
        <p className="text-text-muted text-xs">
          Si la categoría es de vehículo, completa placa y datos. Para artículos
          generales puedes dejar esta sección vacía.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="vehiculo_tipo">Tipo</Label>
            <select
              id="vehiculo_tipo"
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
            <Label htmlFor="vehiculo_motor">Motor</Label>
            <Input id="vehiculo_motor" name="vehiculo_motor" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vehiculo_chasis">Chasis</Label>
            <Input id="vehiculo_chasis" name="vehiculo_chasis" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vehiculo_cilindraje">Cilindraje</Label>
            <Input id="vehiculo_cilindraje" name="vehiculo_cilindraje" type="number" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vehiculo_soat">SOAT vence</Label>
            <Input id="vehiculo_soat" name="vehiculo_soat" type="date" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vehiculo_tecnomecanica">Tecnomecánica vence</Label>
            <Input
              id="vehiculo_tecnomecanica"
              name="vehiculo_tecnomecanica"
              type="date"
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vehiculo_propietario">Propietario registral</Label>
            <Input id="vehiculo_propietario" name="vehiculo_propietario" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vehiculo_documento">Documento propietario</Label>
            <Input id="vehiculo_documento" name="vehiculo_documento" className="h-10" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="vehiculo_limitaciones">Limitaciones / prenda</Label>
            <Input id="vehiculo_limitaciones" name="vehiculo_limitaciones" className="h-10" />
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" name="vehiculo_prenda" value="true" />
            Tiene prenda
          </label>
        </div>
      </section>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Crear artículo
      </Button>
    </form>
  );
}
