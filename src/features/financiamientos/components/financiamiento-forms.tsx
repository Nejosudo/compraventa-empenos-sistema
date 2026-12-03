"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { useState, useActionState, type FormEvent } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ClienteOpcion } from "@/features/compras/queries";
import {
  anularFinanciamientoAction,
  createFinanciamientoAction,
  createPlanFinanciamientoAction,
  pagarLiquidacionFinanciamientoAction,
  registrarEntregaFinanciamientoAction,
  registrarPagoFinanciamientoAction,
  updatePlanFinanciamientoAction,
} from "@/features/financiamientos/actions";
import type { ArticuloVendible } from "@/features/ventas/queries";
import { initialActionState } from "@/lib/action-state";
import {
  DIAS_PERIODO,
  FRECUENCIA_LABELS,
  FRECUENCIAS,
} from "@/lib/financiamientos/estados";
import { formatCOP } from "@/lib/money";
import { METODOS_PAGO, METODO_PAGO_LABELS } from "@/lib/pagos";
import { createClient as createBrowserClient } from "@/lib/supabase/client";

const HOY = new Date().toISOString().slice(0, 10);

export type PlanFinanciamientoInicial = {
  id: string;
  nombre: string;
  frecuencia: "diaria" | "semanal" | "quincenal" | "mensual";
  tasa_ea: number;
  plazo_min: number;
  plazo_max: number;
  cuota_inicial_minima_pct: number;
  cuota_inicial_minima_valor: number;
  mora_mensual: number;
  dias_gracia: number;
  redondeo: number;
  penalidad_pct: number;
};

type Simulacion = {
  plan_id: string;
  plan_nombre: string;
  plan_version: number;
  precio: number;
  cuota_inicial: number;
  monto_financiado: number;
  tasa_ea: number;
  tasa_periodo: number;
  frecuencia: string;
  dias_periodo: number;
  numero_cuotas: number;
  valor_cuota: number;
  total_intereses: number;
  total_a_pagar: number;
  cuotas: Array<{
    numero: number;
    fecha_vencimiento: string;
    capital: number;
    interes: number;
    cuota: number;
    saldo_capital: number;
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

function PlanFields({ plan }: { plan?: PlanFinanciamientoInicial }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-1 sm:col-span-2">
        <Label htmlFor="fin_plan_nombre">Nombre</Label>
        <Input
          id="fin_plan_nombre"
          name="nombre"
          defaultValue={plan?.nombre}
          required
          className="h-9"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="fin_plan_frecuencia">Frecuencia</Label>
        <select
          id="fin_plan_frecuencia"
          name="frecuencia"
          defaultValue={plan?.frecuencia ?? "mensual"}
          className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
        >
          {FRECUENCIAS.map((frecuencia) => (
            <option key={frecuencia} value={frecuencia}>
              {FRECUENCIA_LABELS[frecuencia]} · {DIAS_PERIODO[frecuencia]} días
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="fin_plan_tasa">Tasa efectiva anual %</Label>
        <Input
          id="fin_plan_tasa"
          name="tasa_ea"
          type="number"
          min={0}
          step="0.0001"
          defaultValue={plan?.tasa_ea ?? 24}
          required
          className="h-9"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="fin_plan_min">Plazo mínimo (cuotas)</Label>
        <Input
          id="fin_plan_min"
          name="plazo_min"
          type="number"
          min={1}
          defaultValue={plan?.plazo_min ?? 3}
          required
          className="h-9"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="fin_plan_max">Plazo máximo (cuotas)</Label>
        <Input
          id="fin_plan_max"
          name="plazo_max"
          type="number"
          min={1}
          defaultValue={plan?.plazo_max ?? 24}
          required
          className="h-9"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="fin_plan_ci_pct">Cuota inicial mínima %</Label>
        <Input
          id="fin_plan_ci_pct"
          name="cuota_inicial_minima_pct"
          type="number"
          min={0}
          max={100}
          step="0.01"
          defaultValue={plan?.cuota_inicial_minima_pct ?? 20}
          className="h-9"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="fin_plan_ci_valor">Cuota inicial mínima $</Label>
        <Input
          id="fin_plan_ci_valor"
          name="cuota_inicial_minima_valor"
          type="number"
          min={0}
          step="0.01"
          defaultValue={plan?.cuota_inicial_minima_valor ?? 0}
          className="h-9"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="fin_plan_mora">Mora mensual %</Label>
        <Input
          id="fin_plan_mora"
          name="mora_mensual"
          type="number"
          min={0}
          step="0.0001"
          defaultValue={plan?.mora_mensual ?? 0}
          className="h-9"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="fin_plan_gracia">Días de gracia</Label>
        <Input
          id="fin_plan_gracia"
          name="dias_gracia"
          type="number"
          min={0}
          defaultValue={plan?.dias_gracia ?? 0}
          className="h-9"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="fin_plan_redondeo">Redondeo de cuota</Label>
        <Input
          id="fin_plan_redondeo"
          name="redondeo"
          type="number"
          min={0}
          step="0.01"
          defaultValue={plan?.redondeo ?? 100}
          className="h-9"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="fin_plan_penalidad">
          Penalidad por pago anticipado %
        </Label>
        <Input
          id="fin_plan_penalidad"
          name="penalidad_pct"
          type="number"
          min={0}
          max={100}
          step="0.01"
          defaultValue={plan?.penalidad_pct ?? 0}
          className="h-9"
        />
      </div>
    </div>
  );
}

export function PlanFinanciamientoForm() {
  const [state, formAction, pending] = useActionState(
    createPlanFinanciamientoAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.status === "error" && state.message ? (
        <ErrorAlert message={state.message} />
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-sm">{state.message}</p>
      ) : null}

      <PlanFields />

      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Crear plan
      </Button>
    </form>
  );
}

export function PlanFinanciamientoEditForm({
  plan,
}: {
  plan: PlanFinanciamientoInicial;
}) {
  const [state, formAction, pending] = useActionState(
    updatePlanFinanciamientoAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="plan_id" value={plan.id} />
      <PlanFields plan={plan} />
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Guardar nueva versión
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

export function SimuladorFinanciamientoForm({
  planes,
}: {
  planes: Array<{
    id: string;
    nombre: string;
    version: number;
    frecuencia: "diaria" | "semanal" | "quincenal" | "mensual";
    tasa_ea: number;
    plazo_min: number;
    plazo_max: number;
    cuota_inicial_minima_pct: number;
    cuota_inicial_minima_valor: number;
  }>;
}) {
  const [planId, setPlanId] = useState(planes[0]?.id ?? "");
  const [resultado, setResultado] = useState<Simulacion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const plan = planes.find((item) => item.id === planId);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setCargando(true);

    const formData = new FormData(event.currentTarget);
    const supabase = createBrowserClient();
    const { data, error: rpcError } = await supabase.rpc(
      "fn_simular_financiamiento",
      {
        p_precio: Number(formData.get("precio")),
        p_cuota_inicial: Number(formData.get("cuota_inicial")),
        p_plan_id: String(formData.get("plan_id")),
        p_numero_cuotas: Number(formData.get("numero_cuotas")),
        p_fecha_inicio: String(formData.get("fecha_inicio") || "") || undefined,
      },
    );

    setCargando(false);

    if (rpcError) {
      setResultado(null);
      setError(rpcError.message.replace(/^AUTH_\d+:\s*/, ""));
      return;
    }

    setResultado(data as unknown as Simulacion);
  }

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error ? <ErrorAlert message={error} /> : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1 sm:col-span-2">
            <Label htmlFor="sim_plan">Plan</Label>
            <select
              id="sim_plan"
              name="plan_id"
              value={planId}
              onChange={(event) => setPlanId(event.target.value)}
              required
              className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
            >
              {planes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre} v{item.version} · {item.tasa_ea}% EA ·{" "}
                  {FRECUENCIA_LABELS[item.frecuencia]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="sim_precio">Precio</Label>
            <Input
              id="sim_precio"
              name="precio"
              type="number"
              min={0.01}
              step="0.01"
              required
              className="h-9"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="sim_inicial">Cuota inicial</Label>
            <Input
              id="sim_inicial"
              name="cuota_inicial"
              type="number"
              min={0}
              step="0.01"
              defaultValue={0}
              required
              className="h-9"
            />
            {plan ? (
              <p className="text-text-muted text-xs">
                Mínimo del plan:{" "}
                {plan.cuota_inicial_minima_pct > 0
                  ? `${plan.cuota_inicial_minima_pct}%`
                  : "sin porcentaje"}
                {plan.cuota_inicial_minima_valor > 0
                  ? ` · ${formatCOP(plan.cuota_inicial_minima_valor)}`
                  : ""}
              </p>
            ) : null}
          </div>
          <div className="space-y-1">
            <Label htmlFor="sim_cuotas">Número de cuotas</Label>
            <Input
              id="sim_cuotas"
              name="numero_cuotas"
              type="number"
              min={plan?.plazo_min ?? 1}
              max={plan?.plazo_max ?? 120}
              defaultValue={plan?.plazo_min ?? 6}
              required
              className="h-9"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="sim_fecha">Fecha de inicio</Label>
            <Input
              id="sim_fecha"
              name="fecha_inicio"
              type="date"
              defaultValue={HOY}
              className="h-9"
            />
          </div>
        </div>

        <Button type="submit" className="h-9" disabled={cargando}>
          {cargando ? <LoaderCircle className="animate-spin" /> : null}
          Simular
        </Button>
      </form>

      {resultado ? (
        <div className="space-y-4">
          <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <Resumen
              label="Monto financiado"
              value={formatCOP(resultado.monto_financiado)}
            />
            <Resumen label="Cuota" value={formatCOP(resultado.valor_cuota)} />
            <Resumen
              label="Intereses"
              value={formatCOP(resultado.total_intereses)}
            />
            <Resumen
              label="Total a pagar"
              value={formatCOP(resultado.total_a_pagar)}
            />
          </div>
          <p className="text-text-muted text-xs">
            Tasa periódica {(Number(resultado.tasa_periodo) * 100).toFixed(4)}%
            · plan {resultado.plan_nombre} v{resultado.plan_version} ·{" "}
            {resultado.numero_cuotas} cuotas
          </p>
          <div className="border-border overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[620px] text-sm">
              <thead>
                <tr className="border-border text-text-muted border-b text-left text-xs">
                  <th className="p-2 font-medium">#</th>
                  <th className="p-2 font-medium">Vence</th>
                  <th className="p-2 font-medium">Cuota</th>
                  <th className="p-2 font-medium">Interés</th>
                  <th className="p-2 font-medium">Capital</th>
                  <th className="p-2 font-medium">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {resultado.cuotas.map((cuota) => (
                  <tr
                    key={cuota.numero}
                    className="border-border border-b last:border-b-0"
                  >
                    <td className="p-2">{cuota.numero}</td>
                    <td className="p-2 text-xs">{cuota.fecha_vencimiento}</td>
                    <td className="money p-2">{formatCOP(cuota.cuota)}</td>
                    <td className="money p-2">{formatCOP(cuota.interes)}</td>
                    <td className="money p-2">{formatCOP(cuota.capital)}</td>
                    <td className="money p-2">
                      {formatCOP(cuota.saldo_capital)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-text-muted text-xs">
            Esta simulación no mueve caja ni crea contratos. El valor definitivo
            se calcula otra vez al registrar el financiamiento.
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function FinanciamientoForm({
  clientes,
  articulos,
  planes,
}: {
  clientes: ClienteOpcion[];
  articulos: ArticuloVendible[];
  planes: Array<{
    id: string;
    nombre: string;
    version: number;
    frecuencia: "diaria" | "semanal" | "quincenal" | "mensual";
    tasa_ea: number;
    plazo_min: number;
    plazo_max: number;
    cuota_inicial_minima_pct: number;
    cuota_inicial_minima_valor: number;
  }>;
}) {
  const [state, formAction, pending] = useActionState(
    createFinanciamientoAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [planId, setPlanId] = useState(planes[0]?.id ?? "");
  const [articuloId, setArticuloId] = useState("");
  const [precio, setPrecio] = useState("");
  const [cuotaInicial, setCuotaInicial] = useState("");
  const plan = planes.find((item) => item.id === planId);
  const articulo = articulos.find((item) => item.id === articuloId);

  const minimoPct =
    plan && precio ? (Number(precio) * plan.cuota_inicial_minima_pct) / 100 : 0;
  const minimo = plan
    ? Math.max(minimoPct, plan.cuota_inicial_minima_valor)
    : 0;

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />

      {state.status === "error" && state.message ? (
        <ErrorAlert message={state.message} />
      ) : null}

      <section className="space-y-4">
        <h2 className="text-sm font-semibold">Cliente y artículo</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="fin_cliente">Cliente</Label>
            <select
              id="fin_cliente"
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
            <Label htmlFor="fin_articulo">Artículo</Label>
            <select
              id="fin_articulo"
              name="articulo_id"
              required
              value={articuloId}
              onChange={(event) => {
                const value = event.target.value;
                setArticuloId(value);
                const seleccionado = articulos.find(
                  (item) => item.id === value,
                );
                if (seleccionado) setPrecio(String(seleccionado.precio_venta));
              }}
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              <option value="">Selecciona un artículo</option>
              {articulos.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.codigo_interno} · {item.descripcion} ·{" "}
                  {formatCOP(item.precio_venta)}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="fin_plan">Plan</Label>
            <select
              id="fin_plan"
              name="plan_id"
              required
              value={planId}
              onChange={(event) => setPlanId(event.target.value)}
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              {planes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre} v{item.version} · {item.tasa_ea}% EA ·{" "}
                  {FRECUENCIA_LABELS[item.frecuencia]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="fin_cuotas">Número de cuotas</Label>
            <Input
              id="fin_cuotas"
              name="numero_cuotas"
              type="number"
              min={plan?.plazo_min ?? 1}
              max={plan?.plazo_max ?? 120}
              defaultValue={plan?.plazo_min ?? 6}
              required
              className="h-10"
            />
            {plan ? (
              <p className="text-text-muted text-xs">
                Del plan: {plan.plazo_min} a {plan.plazo_max} cuotas.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="border-border space-y-4 border-t pt-5">
        <h2 className="text-sm font-semibold">Precio y cuota inicial</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="fin_precio">Precio de venta</Label>
            <Input
              id="fin_precio"
              name="precio_venta"
              type="number"
              min={0.01}
              step="0.01"
              required
              value={precio}
              onChange={(event) => setPrecio(event.target.value)}
              className="h-10"
            />
            {articulo ? (
              <p className="text-text-muted text-xs">
                {articulo.descripcion}
                {articulo.placa ? ` · ${articulo.placa}` : ""}
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="fin_inicial">Cuota inicial</Label>
            <Input
              id="fin_inicial"
              name="cuota_inicial"
              type="number"
              min={0}
              step="0.01"
              required
              value={cuotaInicial}
              onChange={(event) => setCuotaInicial(event.target.value)}
              className="h-10"
            />
            {plan ? (
              <p className="text-text-muted text-xs">
                Mínimo: {formatCOP(minimo)} · Se registra en caja como pago de
                venta.
              </p>
            ) : null}
            {plan && Number(cuotaInicial || 0) < minimo ? (
              <p className="text-warning text-xs">
                La cuota inicial está por debajo del mínimo del plan.
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="fin_descuento">Descuento</Label>
            <Input
              id="fin_descuento"
              name="descuento"
              type="number"
              min={0}
              step="0.01"
              defaultValue={0}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fin_impuestos">Impuestos</Label>
            <Input
              id="fin_impuestos"
              name="impuestos"
              type="number"
              min={0}
              step="0.01"
              defaultValue={0}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fin_fecha">Fecha de inicio</Label>
            <Input
              id="fin_fecha"
              name="fecha_inicio"
              type="date"
              defaultValue={HOY}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fin_metodo">Método de la cuota inicial</Label>
            <select
              id="fin_metodo"
              name="metodo_pago_inicial"
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              {METODOS_PAGO.map((metodo) => (
                <option key={metodo} value={metodo}>
                  {METODO_PAGO_LABELS[metodo]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="border-border space-y-2 border-t pt-5">
        <Label htmlFor="fin_observaciones">Observaciones</Label>
        <textarea
          id="fin_observaciones"
          name="observaciones"
          rows={2}
          className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="aceptacion"
            value="true"
            defaultChecked
          />
          El cliente acepta las condiciones del financiamiento
        </label>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" className="h-10" disabled={pending}>
          {pending ? <LoaderCircle className="animate-spin" /> : null}
          Registrar financiamiento
        </Button>
        <Button asChild variant="outline" className="h-10">
          <Link href="/financiamientos/simulador">Abrir simulador</Link>
        </Button>
      </div>
    </form>
  );
}

export function PagoFinanciamientoForm({
  financiamientoId,
  saldoTotal,
}: {
  financiamientoId: string;
  saldoTotal: number;
}) {
  const [state, formAction, pending] = useActionState(
    registrarPagoFinanciamientoAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="financiamiento_id" value={financiamientoId} />
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="pago_fin_monto">Monto</Label>
          <Input
            id="pago_fin_monto"
            name="monto"
            type="number"
            min={0.01}
            step="0.01"
            defaultValue={saldoTotal > 0 ? saldoTotal : ""}
            required
            className="h-9"
          />
          <p className="text-text-muted text-xs">
            Saldo del contrato: {formatCOP(saldoTotal)}
          </p>
        </div>
        <div className="space-y-1">
          <Label htmlFor="pago_fin_metodo">Método</Label>
          <select
            id="pago_fin_metodo"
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
          <Label htmlFor="pago_fin_fecha">Fecha efectiva</Label>
          <Input
            id="pago_fin_fecha"
            name="fecha_efectiva"
            type="date"
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="pago_fin_referencia">Referencia</Label>
          <Input id="pago_fin_referencia" name="referencia" className="h-9" />
        </div>
      </div>
      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar pago
      </Button>
      <p className="text-text-muted text-xs">
        Se aplica primero mora, luego interés y al final capital, desde la cuota
        más antigua.
      </p>
    </form>
  );
}

export function LiquidacionFinanciamientoForm({
  financiamientoId,
  total,
  penalidad,
  esAdmin,
}: {
  financiamientoId: string;
  total: number;
  penalidad: number;
  esAdmin: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    pagarLiquidacionFinanciamientoAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [condonar, setCondonar] = useState(false);

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="financiamiento_id" value={financiamientoId} />
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <p className="text-sm">
        Total estimado a hoy: <strong>{formatCOP(total)}</strong>
      </p>
      <p className="text-text-muted text-xs">
        Incluye capital pendiente, interés causado, mora y penalidad
        {penalidad > 0 ? ` (${formatCOP(penalidad)})` : ""}. No cobra intereses
        futuros; el valor se recalcula al confirmar.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="liq_fin_metodo">Método</Label>
          <select
            id="liq_fin_metodo"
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
          <Label htmlFor="liq_fin_fecha">Fecha efectiva</Label>
          <Input
            id="liq_fin_fecha"
            name="fecha_efectiva"
            type="date"
            className="h-9"
          />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="liq_fin_referencia">Referencia</Label>
          <Input id="liq_fin_referencia" name="referencia" className="h-9" />
        </div>
      </div>
      {esAdmin ? (
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="condonar_penalidad"
              value="true"
              checked={condonar}
              onChange={(event) => setCondonar(event.target.checked)}
            />
            Condonar penalidad por pago anticipado
          </label>
          {condonar ? (
            <Input
              name="motivo_condonacion"
              placeholder="Motivo de la condonación"
              required
              className="h-9"
            />
          ) : null}
        </div>
      ) : null}
      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Cobrar liquidación
      </Button>
    </form>
  );
}

export function EntregaFinanciamientoForm({
  financiamientoId,
  ventaId,
}: {
  financiamientoId: string;
  ventaId: string;
}) {
  const [state, formAction, pending] = useActionState(
    registrarEntregaFinanciamientoAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="financiamiento_id" value={financiamientoId} />
      <input type="hidden" name="venta_id" value={ventaId} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="entrega_fin_nombre">Receptor</Label>
          <Input
            id="entrega_fin_nombre"
            name="receptor_nombre"
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="entrega_fin_documento">Documento</Label>
          <Input
            id="entrega_fin_documento"
            name="receptor_documento"
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="entrega_fin_telefono">Teléfono</Label>
          <Input
            id="entrega_fin_telefono"
            name="receptor_telefono"
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="entrega_fin_observaciones">Observaciones</Label>
          <Input
            id="entrega_fin_observaciones"
            name="observaciones"
            className="h-9"
          />
        </div>
      </div>
      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar entrega
      </Button>
      <p className="text-text-muted text-xs">
        La entrega no libera la garantía: el bloqueo de financiamiento sigue
        vigente hasta el pago total.
      </p>
    </form>
  );
}

export function AnularFinanciamientoForm({
  financiamientoId,
}: {
  financiamientoId: string;
}) {
  const [state, formAction, pending] = useActionState(
    anularFinanciamientoAction,
    initialActionState,
  );
  const [abierto, setAbierto] = useState(false);

  if (!abierto) {
    return (
      <Button type="button" variant="outline" onClick={() => setAbierto(true)}>
        Anular financiamiento
      </Button>
    );
  }

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="financiamiento_id" value={financiamientoId} />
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

function Resumen({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border rounded-lg border p-3">
      <p className="text-text-muted text-xs">{label}</p>
      <p className="money font-semibold">{value}</p>
    </div>
  );
}
