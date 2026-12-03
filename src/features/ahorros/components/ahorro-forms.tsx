"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ClienteOpcion } from "@/features/compras/queries";
import {
  anularAhorroAction,
  aplicarAhorroAction,
  cancelarAhorroAction,
  createPlanAhorroAction,
  registrarAporteAhorroAction,
  retirarAhorroAction,
  updatePlanAhorroAction,
} from "@/features/ahorros/actions";
import type { ArticuloVendible } from "@/features/ventas/queries";
import { initialActionState } from "@/lib/action-state";
import {
  DIAS_PERIODO,
  FRECUENCIA_LABELS,
  FRECUENCIAS,
} from "@/lib/financiamientos/estados";
import { formatCOP } from "@/lib/money";
import { METODOS_PAGO, METODO_PAGO_LABELS } from "@/lib/pagos";

const HOY = new Date().toISOString().slice(0, 10);

export type PlanAhorroInicial = {
  id: string;
  meta_monto: number;
  cuota: number;
  frecuencia: "diaria" | "semanal" | "quincenal" | "mensual";
  tasa_ea: number;
  penalidad_retiro_pct: number;
};

export type CapacidadAhorro = {
  saldo_actual: number;
  contado: Array<{
    id: string;
    codigo_interno: string;
    descripcion: string;
    precio_venta: number;
  }>;
  financiamiento: Array<{
    id: string;
    codigo_interno: string;
    descripcion: string;
    precio_venta: number;
    planes: Array<{
      id: string;
      nombre: string;
      version: number;
      tasa_ea: number;
      plazo_min: number;
      plazo_max: number;
      cuota_inicial_minima: number;
    }>;
  }>;
};

function ErrorAlert({ message }: { message: string }) {
  return (
    <Alert
      variant="destructive"
      className="border-danger-border bg-danger-surface"
    >
      <AlertTitle>No pudimos completar la operación</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}

export function PlanAhorroForm({
  clientes,
  articulos,
}: {
  clientes: ClienteOpcion[];
  articulos: ArticuloVendible[];
}) {
  const [state, formAction, pending] = useActionState(
    createPlanAhorroAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />

      {state.status === "error" && state.message ? (
        <ErrorAlert message={state.message} />
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="aho_cliente">Cliente</Label>
          <select
            id="aho_cliente"
            name="cliente_id"
            required
            className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
          >
            <option value="">Selecciona un cliente</option>
            {clientes.map((cliente) => {
              const nombre =
                cliente.razon_social ??
                [cliente.nombres, cliente.apellidos].filter(Boolean).join(" ");
              return (
                <option key={cliente.id} value={cliente.id}>
                  {cliente.documento} · {nombre || "Sin nombre"}
                </option>
              );
            })}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="aho_meta">Meta de ahorro</Label>
          <Input
            id="aho_meta"
            name="meta_monto"
            type="number"
            min={0.01}
            step="0.01"
            required
            className="h-10"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="aho_cuota">Cuota periódica</Label>
          <Input
            id="aho_cuota"
            name="cuota"
            type="number"
            min={0.01}
            step="0.01"
            required
            className="h-10"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="aho_frecuencia">Frecuencia</Label>
          <select
            id="aho_frecuencia"
            name="frecuencia"
            defaultValue="mensual"
            className="border-input h-10 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            {FRECUENCIAS.map((frecuencia) => (
              <option key={frecuencia} value={frecuencia}>
                {FRECUENCIA_LABELS[frecuencia]} · {DIAS_PERIODO[frecuencia]}{" "}
                días
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="aho_fecha">Fecha de inicio</Label>
          <Input
            id="aho_fecha"
            name="fecha_inicio"
            type="date"
            defaultValue={HOY}
            className="h-10"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="aho_tasa">Tasa EA % (opcional)</Label>
          <Input
            id="aho_tasa"
            name="tasa_ea"
            type="number"
            min={0}
            step="0.0001"
            defaultValue={0}
            className="h-10"
          />
          <p className="text-text-muted text-xs">
            Por defecto el ahorro no genera intereses.
          </p>
        </div>
        <div className="space-y-1">
          <Label htmlFor="aho_penalidad">Penalidad por retiro %</Label>
          <Input
            id="aho_penalidad"
            name="penalidad_retiro_pct"
            type="number"
            min={0}
            max={100}
            step="0.01"
            defaultValue={0}
            className="h-10"
          />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="aho_articulo">Artículo objetivo (opcional)</Label>
          <select
            id="aho_articulo"
            name="articulo_objetivo_id"
            className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
          >
            <option value="">Sin artículo objetivo</option>
            {articulos.map((articulo) => (
              <option key={articulo.id} value={articulo.id}>
                {articulo.codigo_interno} · {articulo.descripcion} ·{" "}
                {formatCOP(articulo.precio_venta)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="aceptacion" value="true" defaultChecked />
        El cliente acepta las condiciones del plan de ahorro
      </label>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Crear plan de ahorro
      </Button>
    </form>
  );
}

export function ActualizarPlanAhorroForm({
  plan,
}: {
  plan: PlanAhorroInicial;
}) {
  const [state, formAction, pending] = useActionState(
    updatePlanAhorroAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="plan_id" value={plan.id} />
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="aho_edit_meta">Meta</Label>
          <Input
            id="aho_edit_meta"
            name="meta_monto"
            type="number"
            min={0.01}
            step="0.01"
            defaultValue={plan.meta_monto}
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="aho_edit_cuota">Cuota</Label>
          <Input
            id="aho_edit_cuota"
            name="cuota"
            type="number"
            min={0.01}
            step="0.01"
            defaultValue={plan.cuota}
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="aho_edit_frecuencia">Frecuencia</Label>
          <select
            id="aho_edit_frecuencia"
            name="frecuencia"
            defaultValue={plan.frecuencia}
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            {FRECUENCIAS.map((frecuencia) => (
              <option key={frecuencia} value={frecuencia}>
                {FRECUENCIA_LABELS[frecuencia]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="aho_edit_tasa">Tasa EA %</Label>
          <Input
            id="aho_edit_tasa"
            name="tasa_ea"
            type="number"
            min={0}
            step="0.0001"
            defaultValue={plan.tasa_ea}
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="aho_edit_penalidad">Penalidad retiro %</Label>
          <Input
            id="aho_edit_penalidad"
            name="penalidad_retiro_pct"
            type="number"
            min={0}
            max={100}
            step="0.01"
            defaultValue={plan.penalidad_retiro_pct}
            className="h-9"
          />
        </div>
      </div>
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Guardar condiciones
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}

export function AporteAhorroForm({
  planId,
  cuota,
}: {
  planId: string;
  cuota: number;
}) {
  const [state, formAction, pending] = useActionState(
    registrarAporteAhorroAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="plan_id" value={planId} />
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="aporte_aho_monto">Monto</Label>
          <Input
            id="aporte_aho_monto"
            name="monto"
            type="number"
            min={1}
            step="0.01"
            defaultValue={cuota}
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="aporte_aho_metodo">Método</Label>
          <select
            id="aporte_aho_metodo"
            name="metodo_pago"
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            {METODOS_PAGO.map((metodo) => (
              <option key={metodo} value={metodo}>
                {METODO_PAGO_LABELS[metodo]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="aporte_aho_fecha">Fecha efectiva</Label>
          <Input
            id="aporte_aho_fecha"
            name="fecha_efectiva"
            type="date"
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="aporte_aho_referencia">Referencia</Label>
          <Input id="aporte_aho_referencia" name="referencia" className="h-9" />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="aporte_aho_observacion">Observación</Label>
          <Input
            id="aporte_aho_observacion"
            name="observacion"
            className="h-9"
          />
        </div>
      </div>
      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar aporte
      </Button>
    </form>
  );
}

export function RetiroAhorroForm({
  planId,
  saldo,
  penalidadPct,
}: {
  planId: string;
  saldo: number;
  penalidadPct: number;
}) {
  const [state, formAction, pending] = useActionState(
    retirarAhorroAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="plan_id" value={planId} />
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <p className="text-text-muted text-xs">
        Saldo disponible {formatCOP(saldo)} · penalidad {penalidadPct}%. El
        valor final se calcula en el servidor.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="retiro_aho_monto">Monto bruto</Label>
          <Input
            id="retiro_aho_monto"
            name="monto"
            type="number"
            min={0.01}
            max={saldo}
            step="0.01"
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="retiro_aho_metodo">Método</Label>
          <select
            id="retiro_aho_metodo"
            name="metodo_pago"
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            {METODOS_PAGO.map((metodo) => (
              <option key={metodo} value={metodo}>
                {METODO_PAGO_LABELS[metodo]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="retiro_aho_fecha">Fecha efectiva</Label>
          <Input
            id="retiro_aho_fecha"
            name="fecha_efectiva"
            type="date"
            className="h-9"
          />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="retiro_aho_motivo">Motivo</Label>
          <Input
            id="retiro_aho_motivo"
            name="motivo"
            required
            className="h-9"
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="identidad_verificada" value="true" />
        Verifiqué la identidad del cliente
      </label>
      <Button
        type="submit"
        variant="outline"
        className="h-9"
        disabled={pending}
      >
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar retiro
      </Button>
    </form>
  );
}

export function CancelarAhorroForm({
  planId,
  saldo,
}: {
  planId: string;
  saldo: number;
}) {
  const [state, formAction, pending] = useActionState(
    cancelarAhorroAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [abierto, setAbierto] = useState(false);

  if (!abierto) {
    return (
      <Button type="button" variant="outline" onClick={() => setAbierto(true)}>
        Cancelar plan
      </Button>
    );
  }

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="plan_id" value={planId} />
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      <p className="text-text-muted text-xs">
        Se devolverá el saldo {formatCOP(saldo)} según la penalidad del plan.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="cancelar_aho_metodo">Método</Label>
          <select
            id="cancelar_aho_metodo"
            name="metodo_pago"
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            {METODOS_PAGO.map((metodo) => (
              <option key={metodo} value={metodo}>
                {METODO_PAGO_LABELS[metodo]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="cancelar_aho_fecha">Fecha efectiva</Label>
          <Input
            id="cancelar_aho_fecha"
            name="fecha_efectiva"
            type="date"
            className="h-9"
          />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="cancelar_aho_motivo">Motivo</Label>
          <Input
            id="cancelar_aho_motivo"
            name="motivo"
            required
            className="h-9"
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="identidad_verificada" value="true" />
        Verifiqué la identidad del cliente
      </label>
      <Button
        type="submit"
        variant="outline"
        className="h-9"
        disabled={pending}
      >
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Confirmar cancelación
      </Button>
    </form>
  );
}

export function AplicarAhorroForm({
  planId,
  saldo,
  capacidad,
}: {
  planId: string;
  saldo: number;
  capacidad: CapacidadAhorro | null;
}) {
  const [state, formAction, pending] = useActionState(
    aplicarAhorroAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [modalidad, setModalidad] = useState<"contado" | "financiado">(
    "contado",
  );
  const [articuloId, setArticuloId] = useState("");
  const [planFinId, setPlanFinId] = useState("");
  const contado = capacidad?.contado ?? [];
  const financiado = capacidad?.financiamiento ?? [];
  const articuloFin = financiado.find((item) => item.id === articuloId);
  const planes = articuloFin?.planes ?? [];
  const planFin = planes.find((item) => item.id === planFinId);

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="plan_id" value={planId} />
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      <p className="text-sm">
        Saldo aplicable: <strong>{formatCOP(saldo)}</strong>
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="aplicar_aho_modalidad">Modalidad</Label>
          <select
            id="aplicar_aho_modalidad"
            name="modalidad"
            value={modalidad}
            onChange={(event) => {
              setModalidad(event.target.value as "contado" | "financiado");
              setArticuloId("");
              setPlanFinId("");
            }}
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            <option value="contado">Contado</option>
            <option value="financiado">Financiado</option>
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="aplicar_aho_articulo">Artículo</Label>
          <select
            id="aplicar_aho_articulo"
            name="articulo_id"
            value={articuloId}
            onChange={(event) => {
              setArticuloId(event.target.value);
              setPlanFinId("");
            }}
            required
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            <option value="">Selecciona</option>
            {(modalidad === "contado" ? contado : financiado).map((item) => (
              <option key={item.id} value={item.id}>
                {item.codigo_interno} · {item.descripcion} ·{" "}
                {formatCOP(item.precio_venta)}
              </option>
            ))}
          </select>
        </div>
        {modalidad === "financiado" ? (
          <>
            <div className="space-y-1">
              <Label htmlFor="aplicar_aho_plan">Plan de financiamiento</Label>
              <select
                id="aplicar_aho_plan"
                name="plan_financiamiento_id"
                value={planFinId}
                onChange={(event) => setPlanFinId(event.target.value)}
                required
                className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
              >
                <option value="">Selecciona</option>
                {planes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nombre} v{item.version} · inicial mínima{" "}
                    {formatCOP(item.cuota_inicial_minima)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="aplicar_aho_cuotas">Cuotas</Label>
              <Input
                id="aplicar_aho_cuotas"
                name="numero_cuotas"
                type="number"
                min={planFin?.plazo_min ?? 1}
                max={planFin?.plazo_max ?? 120}
                defaultValue={planFin?.plazo_min ?? 6}
                required
                className="h-9"
              />
            </div>
          </>
        ) : null}
        <div className="space-y-1">
          <Label htmlFor="aplicar_aho_fecha">Fecha</Label>
          <Input
            id="aplicar_aho_fecha"
            name="fecha"
            type="date"
            className="h-9"
          />
        </div>
      </div>
      {modalidad === "contado" && contado.length === 0 ? (
        <p className="text-warning text-xs">
          No hay artículos disponibles por el saldo actual.
        </p>
      ) : null}
      {modalidad === "financiado" && financiado.length === 0 ? (
        <p className="text-warning text-xs">
          No hay artículos compatibles con la cuota inicial del saldo.
        </p>
      ) : null}
      <Button
        type="submit"
        className="h-9"
        disabled={
          pending ||
          !articuloId ||
          (modalidad === "contado" && contado.length === 0) ||
          (modalidad === "financiado" &&
            (financiado.length === 0 || !planFinId))
        }
      >
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Aplicar ahorro
      </Button>
      <p className="text-text-muted text-xs">
        La aplicación reduce el pasivo del ahorro y se registra como pago de la
        venta o cuota inicial. No genera un segundo ingreso de caja.
      </p>
    </form>
  );
}

export function AnularAhorroForm({ planId }: { planId: string }) {
  const [state, formAction, pending] = useActionState(
    anularAhorroAction,
    initialActionState,
  );
  const [abierto, setAbierto] = useState(false);

  if (!abierto) {
    return (
      <Button type="button" variant="outline" onClick={() => setAbierto(true)}>
        Anular plan
      </Button>
    );
  }

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="plan_id" value={planId} />
      <Input
        name="motivo"
        placeholder="Motivo"
        required
        className="h-9 min-w-56 flex-1"
      />
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "…" : "Confirmar"}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger w-full text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}
