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

const PARAM_META: Record<
  string,
  { label: string; help: string; unit?: string }
> = {
  dias_gracia: {
    label: "Días de gracia",
    help: "Días antes de aplicar mora a una cuota vencida.",
    unit: "días",
  },
  tasa_mora_default: {
    label: "Tasa de mora por defecto",
    help: "Porcentaje mensual aplicado al saldo vencido.",
    unit: "% mensual",
  },
  redondeo_cuota: {
    label: "Redondeo de cuota",
    help: "Múltiplo en pesos al que se redondea la cuota.",
    unit: "COP",
  },
  dias_proximo_vencer: {
    label: "Días para próximo vencimiento",
    help: "Días antes del vencimiento para marcarlo como próximo.",
    unit: "días",
  },
  margen_minimo: {
    label: "Margen mínimo de venta",
    help: "Margen mínimo esperado al vender un artículo.",
    unit: "%",
  },
  politica_reserva_vencida: {
    label: "Política de reserva vencida",
    help: "Qué pasa con el abono al vencer o cancelar: retener, devolver o acreditar.",
  },
  mora_financiamiento: {
    label: "Mora de financiamiento",
    help: "Porcentaje mensual de mora para cuotas de financiamiento.",
    unit: "% mensual",
  },
  prefijos: {
    label: "Prefijos de documentos",
    help: "Prefijo que se usa al generar cada tipo de documento.",
    unit: "JSON",
  },
  politica_retiro_ahorro: {
    label: "Política de retiro de ahorro",
    help: "Reglas de retiro y penalidad del ahorro programado.",
    unit: "JSON",
  },
  version_plantilla: {
    label: "Versión de plantillas",
    help: "Versión base de los contratos y documentos.",
  },
};

const TIPO_CONSECUTIVO: Record<string, string> = {
  empeno: "Empeños",
  venta: "Ventas",
  compra: "Compras",
  financiamiento: "Financiamientos",
  ahorro: "Ahorro programado",
  factura_venta: "Facturas de venta",
  contrato_empeno: "Contratos de empeño",
  contrato_venta: "Contratos de venta",
  contrato_compra: "Contratos de compra",
  contrato_financiamiento: "Contratos de financiamiento",
  contrato_ahorro: "Contratos de ahorro",
};

function valorTexto(parametro: Parametro): string {
  if (parametro.tipo === "json") {
    return JSON.stringify(parametro.valor, null, 2);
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
  const meta = PARAM_META[parametro.clave];

  return (
    <tr className="border-border border-b last:border-b-0">
      <td className="py-4 pr-3 align-top">
        <p className="text-sm font-medium">{meta?.label ?? parametro.clave}</p>
        <p className="text-text-muted mt-0.5 font-mono text-[11px]">
          {parametro.clave}
        </p>
        <p className="text-text-muted mt-1 max-w-64 text-xs leading-relaxed">
          {meta?.help ?? parametro.descripcion ?? "Sin descripción."}
        </p>
        {meta?.unit ? (
          <p className="text-text-muted mt-1 text-[11px]">
            Unidad: {meta.unit}
          </p>
        ) : null}
      </td>
      <td className="py-4 pr-3 align-top">
        <form action={formAction} className="flex flex-wrap items-start gap-2">
          <input type="hidden" name="clave" value={parametro.clave} />
          <input type="hidden" name="tipo" value={parametro.tipo} />
          <input type="hidden" name="grupo" value={parametro.grupo} />
          <input
            type="hidden"
            name="descripcion"
            value={parametro.descripcion ?? meta?.help ?? ""}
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
              rows={4}
              spellCheck={false}
              className="border-input min-w-56 flex-1 rounded-lg border bg-transparent px-2 py-1.5 font-mono text-xs"
            />
          ) : (
            <Input
              name="valor"
              type={
                parametro.tipo === "number"
                  ? "number"
                  : parametro.tipo === "date"
                    ? "date"
                    : "text"
              }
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
      <td className="text-text-muted py-4 text-right align-top text-xs">
        {parametro.tipo === "json" ? "Objeto JSON" : parametro.tipo}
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
        <p className="text-sm font-medium">
          {TIPO_CONSECUTIVO[consecutivo.tipo] ?? consecutivo.tipo}
        </p>
        <p className="text-text-muted mt-0.5 font-mono text-[11px]">
          {consecutivo.tipo} · {consecutivo.anio}
        </p>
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
            title="Prefijo del documento (ej. VEN)"
            className="h-9 w-24"
          />
          <Input
            name="longitud"
            type="number"
            min={1}
            max={12}
            defaultValue={consecutivo.longitud}
            aria-label="Longitud"
            title="Cantidad de dígitos del consecutivo"
            className="h-9 w-20"
          />
          <Input
            name="ultimo_numero"
            type="number"
            min={0}
            defaultValue={consecutivo.ultimo_numero}
            aria-label="Último número emitido"
            title="Último número emitido; no puede disminuir"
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
        <p>Último: {consecutivo.ultimo_numero}</p>
        <p>Siguiente: {consecutivo.ultimo_numero + 1}</p>
        <p className="mt-1 text-[11px]">
          Ancho: {consecutivo.longitud} dígitos
        </p>
      </td>
    </tr>
  );
}
