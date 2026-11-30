"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createClienteAction,
  updateClienteAction,
} from "@/features/clientes/actions";
import {
  TIPOS_CLIENTE,
  TIPOS_DOCUMENTO,
} from "@/features/clientes/schemas";
import { initialActionState } from "@/lib/action-state";

type ClienteInicial = {
  id: string;
  tipo_documento: string;
  documento: string;
  nombres: string | null;
  apellidos: string | null;
  razon_social: string | null;
  telefono: string | null;
  telefono_alt: string | null;
  email: string | null;
  direccion: string | null;
  ciudad: string | null;
  departamento: string | null;
  fecha_nacimiento: string | null;
  tipo_cliente: string;
  estado: string;
  autorizacion_datos: boolean;
};

const TIPO_CLIENTE_LABELS: Record<string, string> = {
  comprador: "Comprador",
  vendedor: "Vendedor",
  empenante: "Empeñante",
  ahorrador: "Ahorrador",
  mixto: "Mixto",
};

const TIPO_DOCUMENTO_LABELS: Record<string, string> = {
  CC: "Cédula de ciudadanía",
  CE: "Cédula de extranjería",
  NIT: "NIT",
  pasaporte: "Pasaporte",
  TI: "Tarjeta de identidad",
  otro: "Otro",
};

export function ClienteForm({
  mode,
  initial,
  puedeCambiarEstado = false,
}: {
  mode: "create" | "edit";
  initial?: ClienteInicial;
  puedeCambiarEstado?: boolean;
}) {
  const action = mode === "create" ? createClienteAction : updateClienteAction;
  const [state, formAction, pending] = useActionState(
    action,
    initialActionState,
  );
  const [values, setValues] = useState({
    tipo_documento: initial?.tipo_documento ?? "CC",
    documento: initial?.documento ?? "",
    nombres: initial?.nombres ?? "",
    apellidos: initial?.apellidos ?? "",
    razon_social: initial?.razon_social ?? "",
    telefono: initial?.telefono ?? "",
    telefono_alt: initial?.telefono_alt ?? "",
    email: initial?.email ?? "",
    direccion: initial?.direccion ?? "",
    ciudad: initial?.ciudad ?? "",
    departamento: initial?.departamento ?? "",
    fecha_nacimiento: initial?.fecha_nacimiento ?? "",
    tipo_cliente: initial?.tipo_cliente ?? "mixto",
    estado: initial?.estado ?? "activo",
  });

  function setField(key: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  return (
    <form action={formAction} className="space-y-6" noValidate>
      {initial ? (
        <input type="hidden" name="cliente_id" value={initial.id} />
      ) : null}

      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos guardar el cliente</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      {state.status === "success" ? (
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>Cliente actualizado</AlertTitle>
          <AlertDescription className="text-success">
            {state.message}
          </AlertDescription>
        </Alert>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-sm font-semibold">Identificación</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="tipo_documento">Tipo de documento</Label>
            <select
              id="tipo_documento"
              name="tipo_documento"
              value={values.tipo_documento}
              onChange={(event) =>
                setField("tipo_documento", event.target.value)
              }
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              {TIPOS_DOCUMENTO.map((tipo) => (
                <option key={tipo} value={tipo}>
                  {TIPO_DOCUMENTO_LABELS[tipo] ?? tipo}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="documento">Número de documento</Label>
            <Input
              id="documento"
              name="documento"
              value={values.documento}
              onChange={(event) => setField("documento", event.target.value)}
              required
              className="h-10"
              aria-invalid={Boolean(state.fields?.documento) || undefined}
            />
            {state.fields?.documento ? (
              <p className="text-danger text-xs">{state.fields.documento}</p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="space-y-4 border-t border-border pt-5">
        <h2 className="text-sm font-semibold">Nombre o razón social</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="nombres">Nombres</Label>
            <Input
              id="nombres"
              name="nombres"
              value={values.nombres}
              onChange={(event) => setField("nombres", event.target.value)}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="apellidos">Apellidos</Label>
            <Input
              id="apellidos"
              name="apellidos"
              value={values.apellidos}
              onChange={(event) => setField("apellidos", event.target.value)}
              className="h-10"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="razon_social">Razón social (persona jurídica)</Label>
            <Input
              id="razon_social"
              name="razon_social"
              value={values.razon_social}
              onChange={(event) => setField("razon_social", event.target.value)}
              className="h-10"
            />
          </div>
        </div>
        {state.fields?.nombres ? (
          <p className="text-danger text-xs">{state.fields.nombres}</p>
        ) : null}
      </section>

      <section className="space-y-4 border-t border-border pt-5">
        <h2 className="text-sm font-semibold">Contacto</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="telefono">Teléfono</Label>
            <Input
              id="telefono"
              name="telefono"
              value={values.telefono}
              onChange={(event) => setField("telefono", event.target.value)}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="telefono_alt">Teléfono alterno</Label>
            <Input
              id="telefono_alt"
              name="telefono_alt"
              value={values.telefono_alt}
              onChange={(event) => setField("telefono_alt", event.target.value)}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Correo</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={values.email}
              onChange={(event) => setField("email", event.target.value)}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fecha_nacimiento">Fecha de nacimiento</Label>
            <Input
              id="fecha_nacimiento"
              name="fecha_nacimiento"
              type="date"
              value={values.fecha_nacimiento}
              onChange={(event) =>
                setField("fecha_nacimiento", event.target.value)
              }
              className="h-10"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="direccion">Dirección</Label>
            <Input
              id="direccion"
              name="direccion"
              value={values.direccion}
              onChange={(event) => setField("direccion", event.target.value)}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ciudad">Ciudad</Label>
            <Input
              id="ciudad"
              name="ciudad"
              value={values.ciudad}
              onChange={(event) => setField("ciudad", event.target.value)}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="departamento">Departamento</Label>
            <Input
              id="departamento"
              name="departamento"
              value={values.departamento}
              onChange={(event) => setField("departamento", event.target.value)}
              className="h-10"
            />
          </div>
        </div>
      </section>

      <section className="space-y-4 border-t border-border pt-5">
        <h2 className="text-sm font-semibold">Clasificación</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="tipo_cliente">Tipo de cliente</Label>
            <select
              id="tipo_cliente"
              name="tipo_cliente"
              value={values.tipo_cliente}
              onChange={(event) =>
                setField("tipo_cliente", event.target.value)
              }
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              {TIPOS_CLIENTE.map((tipo) => (
                <option key={tipo} value={tipo}>
                  {TIPO_CLIENTE_LABELS[tipo] ?? tipo}
                </option>
              ))}
            </select>
          </div>

          {mode === "edit" && puedeCambiarEstado ? (
            <div className="space-y-2">
              <Label htmlFor="estado">Estado</Label>
              <select
                id="estado"
                name="estado"
                value={values.estado}
                onChange={(event) => setField("estado", event.target.value)}
                className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
                <option value="bloqueado">Bloqueado</option>
              </select>
            </div>
          ) : null}
        </div>

        {mode === "create" ? (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="autorizacion_datos" />
            Autorización de tratamiento de datos
          </label>
        ) : null}
      </section>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : null}
        {pending
          ? "Guardando…"
          : mode === "create"
            ? "Crear cliente"
            : "Guardar cambios"}
      </Button>
    </form>
  );
}
