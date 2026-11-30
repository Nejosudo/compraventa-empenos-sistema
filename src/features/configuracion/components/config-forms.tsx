"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  configureConsecutiveAction,
  updateLocalSettingsAction,
  upsertParameterAction,
} from "@/features/configuracion/actions";
import { initialActionState } from "@/lib/action-state";
import type { Json } from "@/types/database";

type LocalSettings = {
  id: string;
  nombre: string;
  nit: string | null;
  direccion: string | null;
  ciudad: string | null;
  departamento: string | null;
  telefono: string | null;
  email: string | null;
  zona_horaria: string;
  moneda: string;
};

type Parametro = {
  id: string;
  clave: string;
  valor: Json;
  tipo: string;
  grupo: string;
  descripcion: string | null;
};

type Consecutivo = {
  id: string;
  tipo: string;
  prefijo: string;
  anio: number;
  ultimo_numero: number;
  longitud: number;
};

function valorTexto(parametro: Parametro): string {
  if (parametro.tipo === "json") {
    return JSON.stringify(parametro.valor);
  }

  if (typeof parametro.valor === "string") {
    return parametro.valor;
  }

  return String(parametro.valor ?? "");
}

export function LocalSettingsForm({ local }: { local: LocalSettings }) {
  const [state, formAction, pending] = useActionState(
    updateLocalSettingsAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="local_id" value={local.id} />

      {state.status === "success" ? (
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>Datos actualizados</AlertTitle>
          <AlertDescription className="text-success">
            {state.message}
          </AlertDescription>
        </Alert>
      ) : null}

      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos guardar</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="local-nombre">Nombre comercial</Label>
          <Input
            id="local-nombre"
            name="nombre"
            defaultValue={local.nombre}
            required
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="local-nit">NIT</Label>
          <Input
            id="local-nit"
            name="nit"
            defaultValue={local.nit ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="local-telefono">Teléfono</Label>
          <Input
            id="local-telefono"
            name="telefono"
            defaultValue={local.telefono ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="local-direccion">Dirección</Label>
          <Input
            id="local-direccion"
            name="direccion"
            defaultValue={local.direccion ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="local-ciudad">Ciudad</Label>
          <Input
            id="local-ciudad"
            name="ciudad"
            defaultValue={local.ciudad ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="local-departamento">Departamento</Label>
          <Input
            id="local-departamento"
            name="departamento"
            defaultValue={local.departamento ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="local-email">Correo</Label>
          <Input
            id="local-email"
            name="email"
            type="email"
            defaultValue={local.email ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="local-zona">Zona horaria</Label>
          <Input
            id="local-zona"
            name="zona_horaria"
            defaultValue={local.zona_horaria}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="local-moneda">Moneda</Label>
          <Input
            id="local-moneda"
            name="moneda"
            defaultValue={local.moneda}
            maxLength={3}
            className="h-10 uppercase"
          />
        </div>
      </div>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : null}
        {pending ? "Guardando…" : "Guardar datos del local"}
      </Button>
    </form>
  );
}

export function ParametroRow({ parametro }: { parametro: Parametro }) {
  const [state, formAction, pending] = useActionState(
    upsertParameterAction,
    initialActionState,
  );

  return (
    <tr className="border-border border-b last:border-b-0">
      <td className="py-3 pr-3 align-top">
        <p className="font-mono text-xs font-medium">{parametro.clave}</p>
        <p className="text-text-muted mt-0.5 text-[11px]">
          {parametro.grupo} · {parametro.tipo}
        </p>
      </td>
      <td className="py-3 pr-3 align-top">
        <form action={formAction} className="flex flex-wrap items-start gap-2">
          <input type="hidden" name="clave" value={parametro.clave} />
          <input type="hidden" name="tipo" value={parametro.tipo} />
          <input type="hidden" name="grupo" value={parametro.grupo} />
          <input
            type="hidden"
            name="descripcion"
            value={parametro.descripcion ?? ""}
          />

          {parametro.tipo === "boolean" ? (
            <select
              name="valor"
              defaultValue={parametro.valor ? "true" : "false"}
              className="border-input h-9 rounded-lg border bg-transparent px-2 text-sm"
            >
              <option value="true">Verdadero</option>
              <option value="false">Falso</option>
            </select>
          ) : parametro.tipo === "json" ? (
            <textarea
              name="valor"
              defaultValue={valorTexto(parametro)}
              rows={2}
              className="border-input min-w-48 flex-1 rounded-lg border bg-transparent px-2 py-1.5 font-mono text-xs"
            />
          ) : (
            <Input
              name="valor"
              type={parametro.tipo === "number" ? "number" : "text"}
              step={parametro.tipo === "number" ? "any" : undefined}
              defaultValue={valorTexto(parametro)}
              className="h-9 min-w-40 flex-1"
            />
          )}

          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "…" : "Guardar"}
          </Button>
        </form>

        {state.status === "error" && state.message ? (
          <p className="text-danger mt-1 text-xs">{state.message}</p>
        ) : null}
        {state.status === "success" ? (
          <p className="text-success mt-1 text-xs">Guardado</p>
        ) : null}
      </td>
      <td className="text-text-muted py-3 text-right align-top text-xs">
        {parametro.descripcion ?? "—"}
      </td>
    </tr>
  );
}

export function ConsecutivoRow({
  consecutivo,
  localId,
}: {
  consecutivo: Consecutivo;
  localId: string;
}) {
  const [state, formAction, pending] = useActionState(
    configureConsecutiveAction,
    initialActionState,
  );

  return (
    <tr className="border-border border-b last:border-b-0">
      <td className="py-3 pr-3 align-top">
        <p className="font-mono text-xs font-medium">{consecutivo.tipo}</p>
        <p className="text-text-muted mt-0.5 text-[11px]">{consecutivo.anio}</p>
      </td>
      <td className="py-3 pr-3 align-top">
        <form action={formAction} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="local_id" value={localId} />
          <input type="hidden" name="tipo" value={consecutivo.tipo} />
          <input type="hidden" name="anio" value={consecutivo.anio} />
          <Input
            name="prefijo"
            defaultValue={consecutivo.prefijo}
            maxLength={12}
            aria-label="Prefijo"
            className="h-9 w-24"
          />
          <Input
            name="longitud"
            type="number"
            min={1}
            max={12}
            defaultValue={consecutivo.longitud}
            aria-label="Longitud"
            className="h-9 w-20"
          />
          <Input
            name="ultimo_numero"
            type="number"
            min={0}
            defaultValue={consecutivo.ultimo_numero}
            aria-label="Último número"
            className="h-9 w-28"
          />
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "…" : "Guardar"}
          </Button>
        </form>

        {state.status === "error" && state.message ? (
          <p className="text-danger mt-1 text-xs">{state.message}</p>
        ) : null}
        {state.status === "success" ? (
          <p className="text-success mt-1 text-xs">Guardado</p>
        ) : null}
      </td>
      <td className="text-text-muted py-3 text-right align-top text-xs">
        Siguiente: {consecutivo.ultimo_numero + 1}
      </td>
    </tr>
  );
}
