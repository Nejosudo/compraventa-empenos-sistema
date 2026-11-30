"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  abrirChecklistAction,
  cerrarChecklistAction,
  contarItemAction,
  resolverDiferenciaAction,
} from "@/features/inventario/actions";
import type { CategoriaItem } from "@/features/inventario/queries";
import { initialActionState } from "@/lib/action-state";

export function ChecklistForm({
  categorias,
}: {
  categorias: CategoriaItem[];
}) {
  const [state, formAction, pending] = useActionState(
    abrirChecklistAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos abrir el checklist</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="checklist_nombre">Nombre</Label>
          <Input
            id="checklist_nombre"
            name="nombre"
            defaultValue={`Conteo ${new Date().toISOString().slice(0, 10)}`}
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="alcance_tipo">Alcance</Label>
          <select
            id="alcance_tipo"
            name="alcance_tipo"
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            <option value="todo">Todo el inventario</option>
            <option value="categoria">Una categoría</option>
            <option value="ubicacion">Una ubicación</option>
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="checklist_categoria">Categoría (opcional)</Label>
          <select
            id="checklist_categoria"
            name="categoria_id"
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            <option value="">Todas</option>
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nombre}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="checklist_ubicacion">Ubicación (opcional)</Label>
          <Input id="checklist_ubicacion" name="ubicacion" className="h-9" />
        </div>
      </div>

      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Abrir checklist
      </Button>
    </form>
  );
}

export function ConteoForm({
  checklistId,
  articuloId,
  codigo,
  descripcion,
  estadoActual,
  editable = true,
}: {
  checklistId: string;
  articuloId: string;
  codigo: string;
  descripcion: string;
  estadoActual: string;
  editable?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    contarItemAction,
    initialActionState,
  );

  return (
    <tr className="border-border border-b last:border-b-0">
      <td className="py-2 pr-3 align-top">
        <p className="font-mono text-xs">{codigo}</p>
        <p className="text-text-secondary text-sm">{descripcion}</p>
        {state.status === "error" && state.message ? (
          <p className="text-danger mt-1 text-xs">{state.message}</p>
        ) : null}
        {state.status === "success" ? (
          <p className="text-success mt-1 text-xs">Guardado</p>
        ) : null}
      </td>
      <td className="py-2 pr-3 align-top">
        {editable ? (
          <form action={formAction} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="checklist_id" value={checklistId} />
            <input type="hidden" name="articulo_id" value={articuloId} />
            <select
              name="estado"
              defaultValue={estadoActual === "pendiente" ? "ok" : estadoActual}
              className="border-input h-9 rounded-lg border bg-transparent px-2 text-xs"
            >
              <option value="ok">OK</option>
              <option value="faltante">Faltante</option>
              <option value="ubicacion_distinta">Otra ubicación</option>
              <option value="danado">Dañado</option>
            </select>
            <Input
              name="observacion"
              placeholder="Observación"
              className="h-9 min-w-40 flex-1"
            />
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "…" : "Guardar"}
            </Button>
          </form>
        ) : (
          <p className="text-text-muted text-xs">
            Checklist cerrado; el conteo no se modifica.
          </p>
        )}
      </td>
      <td className="text-text-muted py-2 text-right align-top text-xs">
        {estadoActual}
      </td>
    </tr>
  );
}

export function CerrarChecklistForm({
  checklistId,
}: {
  checklistId: string;
}) {
  const [state, formAction, pending] = useActionState(
    cerrarChecklistAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="checklist_id" value={checklistId} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="space-y-1">
        <Label htmlFor="observaciones_checklist">Observaciones de cierre</Label>
        <textarea
          id="observaciones_checklist"
          name="observaciones"
          rows={2}
          className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
        />
      </div>
      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? "Cerrando…" : "Cerrar checklist"}
      </Button>
    </form>
  );
}

export function ResolverForm({
  itemId,
  checklistId,
}: {
  itemId: string;
  checklistId: string;
}) {
  const [state, formAction, pending] = useActionState(
    resolverDiferenciaAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="item_id" value={itemId} />
      <input type="hidden" name="checklist_id" value={checklistId} />
      <select
        name="accion"
        className="border-input h-8 rounded-lg border bg-transparent px-2 text-xs"
      >
        <option value="justificacion">Justificación</option>
        <option value="ajuste">Ajuste</option>
        <option value="reubicacion">Reubicación</option>
        <option value="baja">Baja</option>
      </select>
      <Input
        name="motivo"
        placeholder="Motivo"
        required
        className="h-8 min-w-40 flex-1"
      />
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "…" : "Resolver"}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger w-full text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}
