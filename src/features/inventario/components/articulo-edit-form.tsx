"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  updateArticuloAction,
  updateVehiculoAction,
} from "@/features/inventario/actions";
import { initialActionState } from "@/lib/action-state";

export type ArticuloEditable = {
  id: string;
  descripcion: string;
  marca: string | null;
  modelo: string | null;
  linea: string | null;
  anio: number | null;
  color: string | null;
  serial: string | null;
  placa: string | null;
  condicion: string;
  ubicacion: string | null;
  valor_avaluo: number;
  observaciones: string | null;
};

export function ArticuloEditForm({
  articulo,
  esAdmin,
}: {
  articulo: ArticuloEditable;
  esAdmin: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    updateArticuloAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="articulo_id" value={articulo.id} />

      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos guardar el artículo</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}
      {state.status === "success" ? (
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>Artículo actualizado</AlertTitle>
          <AlertDescription className="text-success">
            {state.message}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="edit_descripcion">Descripción</Label>
          <Input
            id="edit_descripcion"
            name="descripcion"
            defaultValue={articulo.descripcion}
            required
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit_marca">Marca</Label>
          <Input
            id="edit_marca"
            name="marca"
            defaultValue={articulo.marca ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit_modelo">Modelo</Label>
          <Input
            id="edit_modelo"
            name="modelo"
            defaultValue={articulo.modelo ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit_linea">Línea</Label>
          <Input
            id="edit_linea"
            name="linea"
            defaultValue={articulo.linea ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit_anio">Año</Label>
          <Input
            id="edit_anio"
            name="anio"
            type="number"
            min={1900}
            max={2100}
            defaultValue={articulo.anio ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit_color">Color</Label>
          <Input
            id="edit_color"
            name="color"
            defaultValue={articulo.color ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit_condicion">Condición</Label>
          <select
            id="edit_condicion"
            name="condicion"
            defaultValue={articulo.condicion}
            className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
          >
            <option value="usado">Usado</option>
            <option value="nuevo">Nuevo</option>
            <option value="reparado">Reparado</option>
            <option value="para_repuestos">Para repuestos</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit_serial">Serial</Label>
          <Input
            id="edit_serial"
            name="serial"
            defaultValue={articulo.serial ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit_placa">Placa</Label>
          <Input
            id="edit_placa"
            name="placa"
            defaultValue={articulo.placa ?? ""}
            className="h-10 uppercase"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit_ubicacion">Ubicación</Label>
          <Input
            id="edit_ubicacion"
            name="ubicacion"
            defaultValue={articulo.ubicacion ?? ""}
            className="h-10"
          />
        </div>
        {esAdmin ? (
          <div className="space-y-2">
            <Label htmlFor="edit_valor_avaluo">Valor de avalúo</Label>
            <Input
              id="edit_valor_avaluo"
              name="valor_avaluo"
              type="number"
              min={0}
              step="0.01"
              defaultValue={articulo.valor_avaluo}
              className="h-10"
            />
          </div>
        ) : null}
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="edit_observaciones">Observaciones</Label>
          <textarea
            id="edit_observaciones"
            name="observaciones"
            rows={3}
            defaultValue={articulo.observaciones ?? ""}
            className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
          />
        </div>
      </div>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Guardar artículo
      </Button>
    </form>
  );
}

export type VehiculoEditable = {
  tipo: string;
  placa: string;
  motor: string | null;
  chasis: string | null;
  cilindraje: number | null;
  soat_vencimiento: string | null;
  tecnomecanica_vencimiento: string | null;
  prenda: boolean;
  limitaciones: string | null;
  propietario_registral: string | null;
  documento_propietario: string | null;
};

export function VehiculoEditForm({
  articuloId,
  vehiculo,
  placaArticulo,
}: {
  articuloId: string;
  vehiculo: VehiculoEditable | null;
  placaArticulo: string | null;
}) {
  const [state, formAction, pending] = useActionState(
    updateVehiculoAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="articulo_id" value={articuloId} />

      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos guardar el vehículo</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}
      {state.status === "success" ? (
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>Vehículo actualizado</AlertTitle>
          <AlertDescription className="text-success">
            {state.message}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="veh_tipo">Tipo</Label>
          <select
            id="veh_tipo"
            name="vehiculo_tipo"
            defaultValue={vehiculo?.tipo ?? "carro"}
            className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
          >
            <option value="carro">Carro</option>
            <option value="moto">Moto</option>
            <option value="otro">Otro</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="veh_placa">Placa</Label>
          <Input
            id="veh_placa"
            name="placa"
            defaultValue={vehiculo?.placa ?? placaArticulo ?? ""}
            required
            className="h-10 uppercase"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="veh_motor">Motor</Label>
          <Input
            id="veh_motor"
            name="vehiculo_motor"
            defaultValue={vehiculo?.motor ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="veh_chasis">Chasis</Label>
          <Input
            id="veh_chasis"
            name="vehiculo_chasis"
            defaultValue={vehiculo?.chasis ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="veh_cilindraje">Cilindraje</Label>
          <Input
            id="veh_cilindraje"
            name="vehiculo_cilindraje"
            type="number"
            defaultValue={vehiculo?.cilindraje ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="veh_soat">SOAT vence</Label>
          <Input
            id="veh_soat"
            name="vehiculo_soat"
            type="date"
            defaultValue={vehiculo?.soat_vencimiento ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="veh_tecnomecanica">Tecnomecánica vence</Label>
          <Input
            id="veh_tecnomecanica"
            name="vehiculo_tecnomecanica"
            type="date"
            defaultValue={vehiculo?.tecnomecanica_vencimiento ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="veh_propietario">Propietario registral</Label>
          <Input
            id="veh_propietario"
            name="vehiculo_propietario"
            defaultValue={vehiculo?.propietario_registral ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="veh_documento">Documento propietario</Label>
          <Input
            id="veh_documento"
            name="vehiculo_documento"
            defaultValue={vehiculo?.documento_propietario ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="veh_limitaciones">Limitaciones / prenda</Label>
          <Input
            id="veh_limitaciones"
            name="vehiculo_limitaciones"
            defaultValue={vehiculo?.limitaciones ?? ""}
            className="h-10"
          />
        </div>
        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            name="vehiculo_prenda"
            value="true"
            defaultChecked={vehiculo?.prenda ?? false}
          />
          Tiene prenda
        </label>
      </div>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Guardar vehículo
      </Button>
    </form>
  );
}
