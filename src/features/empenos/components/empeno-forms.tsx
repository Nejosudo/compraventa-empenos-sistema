"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ClienteOpcion } from "@/features/compras/queries";
import {
  adjudicarEmpenoAction,
  anularEmpenoAction,
  anularPagoEmpenoAction,
  createEmpenoAction,
  createPlanEmpenoAction,
  pagarRecuperacionAction,
  pasarRecuperacionAction,
  registrarPagoEmpenoAction,
  renovarEmpenoAction,
  rescatarEmpenoAction,
  updatePlanEmpenoAction,
} from "@/features/empenos/actions";
import type { CategoriaItem } from "@/features/inventario/queries";
import { initialActionState } from "@/lib/action-state";
import { formatCOP } from "@/lib/money";
import { METODOS_PAGO, METODO_PAGO_LABELS } from "@/lib/pagos";

const HOY = new Date().toISOString().slice(0, 10);

export type PlanEmpenoInicial = {
  id: string;
  nombre: string;
  tasa_interes_mensual: number;
  plazo_default_dias: number;
  dias_gracia: number;
  tasa_mora_mensual: number;
  cargo_admin: number;
  redondeo: number;
  porcentaje_max_avaluo: number;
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

export function PlanEmpenoForm() {
  const [state, formAction, pending] = useActionState(
    createPlanEmpenoAction,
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

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="plan_nombre">Nombre</Label>
          <Input id="plan_nombre" name="nombre" required className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="plan_tasa">Tasa mensual %</Label>
          <Input
            id="plan_tasa"
            name="tasa_interes_mensual"
            type="number"
            min={0}
            step="0.0001"
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="plan_plazo">Plazo por defecto (días)</Label>
          <Input
            id="plan_plazo"
            name="plazo_default_dias"
            type="number"
            min={1}
            defaultValue={30}
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="plan_gracia">Días de gracia</Label>
          <Input
            id="plan_gracia"
            name="dias_gracia"
            type="number"
            min={0}
            defaultValue={0}
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="plan_mora">Mora mensual %</Label>
          <Input
            id="plan_mora"
            name="tasa_mora_mensual"
            type="number"
            min={0}
            step="0.0001"
            defaultValue={0}
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="plan_cargo">Cargo administrativo</Label>
          <Input
            id="plan_cargo"
            name="cargo_admin"
            type="number"
            min={0}
            step="0.01"
            defaultValue={0}
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="plan_redondeo">Redondeo</Label>
          <Input
            id="plan_redondeo"
            name="redondeo"
            type="number"
            min={0}
            step="0.01"
            defaultValue={0}
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="plan_porcentaje">% recomendado del avalúo</Label>
          <Input
            id="plan_porcentaje"
            name="porcentaje_max_avaluo"
            type="number"
            min={0}
            max={100}
            step="0.01"
            defaultValue={50}
            required
            className="h-9"
          />
          <p className="text-text-muted text-xs">
            Es una recomendación. El administrador puede prestar un monto mayor;
            el colaborador no.
          </p>
        </div>
      </div>

      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Crear plan
      </Button>
    </form>
  );
}

export function PlanEmpenoEditForm({ plan }: { plan: PlanEmpenoInicial }) {
  const [state, formAction, pending] = useActionState(
    updatePlanEmpenoAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="plan_id" value={plan.id} />
      <Input name="nombre" defaultValue={plan.nombre} required aria-label="Nombre" className="h-8 w-40" />
      <Input name="tasa_interes_mensual" type="number" min={0} step="0.0001" defaultValue={plan.tasa_interes_mensual} aria-label="Tasa mensual" className="h-8 w-24" />
      <Input name="plazo_default_dias" type="number" min={1} defaultValue={plan.plazo_default_dias} aria-label="Plazo" className="h-8 w-20" />
      <Input name="dias_gracia" type="number" min={0} defaultValue={plan.dias_gracia} aria-label="Gracia" className="h-8 w-20" />
      <Input name="tasa_mora_mensual" type="number" min={0} step="0.0001" defaultValue={plan.tasa_mora_mensual} aria-label="Mora" className="h-8 w-20" />
      <Input name="cargo_admin" type="number" min={0} step="0.01" defaultValue={plan.cargo_admin} aria-label="Cargo" className="h-8 w-24" />
      <Input name="redondeo" type="number" min={0} step="0.01" defaultValue={plan.redondeo} aria-label="Redondeo" className="h-8 w-20" />
      <Input name="porcentaje_max_avaluo" type="number" min={0} max={100} step="0.01" defaultValue={plan.porcentaje_max_avaluo} aria-label="% recomendado del avalúo" className="h-8 w-20" />
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Nueva versión
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger w-full text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success w-full text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}

export function EmpenoForm({
  clientes,
  planes,
  categorias,
  esAdmin,
}: {
  clientes: ClienteOpcion[];
  planes: Array<{
    id: string;
    nombre: string;
    version: number;
    tasa_interes_mensual: number;
    plazo_default_dias: number;
    porcentaje_max_avaluo: number;
  }>;
  categorias: CategoriaItem[];
  esAdmin: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    createEmpenoAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [planId, setPlanId] = useState("");
  const [monto, setMonto] = useState("");
  const [avaluo, setAvaluo] = useState("");
  const plan = planes.find((item) => item.id === planId);
  const maximo =
    plan && avaluo
      ? (Number(avaluo) * plan.porcentaje_max_avaluo) / 100
      : null;

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />

      {state.status === "error" && state.message ? (
        <ErrorAlert message={state.message} />
      ) : null}

      <section className="space-y-4">
        <h2 className="text-sm font-semibold">Cliente y plan</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="emp_cliente">Cliente</Label>
            <select
              id="emp_cliente"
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
            <Label htmlFor="emp_plan">Plan</Label>
            <select
              id="emp_plan"
              name="plan_id"
              required
              value={planId}
              onChange={(event) => setPlanId(event.target.value)}
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              <option value="">Selecciona un plan</option>
              {planes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre} v{item.version} · {item.tasa_interes_mensual}% mensual
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_monto">Monto prestado</Label>
            <Input
              id="emp_monto"
              name="monto_prestado"
              type="number"
              min={0.01}
              step="0.01"
              required
              value={monto}
              onChange={(event) => setMonto(event.target.value)}
              className="h-10"
            />
            {maximo !== null ? (
              <p className="text-text-muted text-xs">
                Recomendación según avalúo: {formatCOP(maximo)}
              </p>
            ) : null}
            {maximo !== null && Number(monto || 0) > maximo ? (
              <p className={esAdmin ? "text-warning text-xs" : "text-danger text-xs"}>
                {esAdmin
                  ? "El monto supera la recomendación. Puedes continuar; queda auditado."
                  : "El monto supera la recomendación y requiere autorización del administrador."}
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_avaluo">Valor del avalúo</Label>
            <Input
              id="emp_avaluo"
              name="valor_avaluo"
              type="number"
              min={0.01}
              step="0.01"
              required
              value={avaluo}
              onChange={(event) => setAvaluo(event.target.value)}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_plazo">Plazo (días)</Label>
            <Input
              id="emp_plazo"
              name="plazo_dias"
              type="number"
              min={1}
              defaultValue={plan?.plazo_default_dias ?? 30}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_fecha">Fecha de inicio</Label>
            <Input
              id="emp_fecha"
              name="fecha_inicio"
              type="date"
              defaultValue={HOY}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_metodo">Método de desembolso</Label>
            <select
              id="emp_metodo"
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
        </div>
      </section>

      <section className="space-y-4 border-t border-border pt-5">
        <h2 className="text-sm font-semibold">Artículo en garantía</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="emp_categoria">Categoría</Label>
            <select
              id="emp_categoria"
              name="categoria_id"
              required
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="emp_descripcion">Descripción</Label>
            <Input id="emp_descripcion" name="descripcion" required className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_marca">Marca</Label>
            <Input id="emp_marca" name="marca" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_modelo">Modelo</Label>
            <Input id="emp_modelo" name="modelo" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_serial">Serial</Label>
            <Input id="emp_serial" name="serial" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_placa">Placa</Label>
            <Input id="emp_placa" name="placa" className="h-10 uppercase" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_condicion">Condición</Label>
            <select
              id="emp_condicion"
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
            <Label htmlFor="emp_ubicacion">Ubicación</Label>
            <Input id="emp_ubicacion" name="ubicacion" className="h-10" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="emp_obs_articulo">Observaciones del artículo</Label>
            <textarea
              id="emp_obs_articulo"
              name="observaciones_articulo"
              rows={2}
              className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
            />
          </div>
        </div>
      </section>

      <section className="space-y-4 border-t border-border pt-5">
        <h2 className="text-sm font-semibold">Vehículo (si aplica)</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="emp_veh_tipo">Tipo</Label>
            <select id="emp_veh_tipo" name="vehiculo_tipo" className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm">
              <option value="">No aplica</option>
              <option value="carro">Carro</option>
              <option value="moto">Moto</option>
              <option value="otro">Otro</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_veh_motor">Motor</Label>
            <Input id="emp_veh_motor" name="vehiculo_motor" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_veh_chasis">Chasis</Label>
            <Input id="emp_veh_chasis" name="vehiculo_chasis" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_veh_soat">SOAT vence</Label>
            <Input id="emp_veh_soat" name="vehiculo_soat" type="date" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_veh_tecno">Tecnomecánica vence</Label>
            <Input id="emp_veh_tecno" name="vehiculo_tecnomecanica" type="date" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_veh_propietario">Propietario registral</Label>
            <Input id="emp_veh_propietario" name="vehiculo_propietario" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emp_veh_documento">Documento propietario</Label>
            <Input id="emp_veh_documento" name="vehiculo_documento" className="h-10" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="emp_veh_limitaciones">Limitaciones / prenda</Label>
            <Input id="emp_veh_limitaciones" name="vehiculo_limitaciones" className="h-10" />
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" name="vehiculo_prenda" value="true" />
            Tiene prenda
          </label>
        </div>
      </section>

      <section className="space-y-2 border-t border-border pt-5">
        <Label htmlFor="emp_observaciones">Observaciones del empeño</Label>
        <textarea
          id="emp_observaciones"
          name="observaciones_empeno"
          rows={2}
          className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="aceptacion" value="true" defaultChecked />
          El cliente acepta las condiciones del empeño
        </label>
      </section>

      <Button
        type="submit"
        className="h-10"
        disabled={
          pending ||
          (!esAdmin && maximo !== null && Number(monto || 0) > maximo)
        }
      >
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar empeño
      </Button>
    </form>
  );
}

export function PagoEmpenoForm({
  empenoId,
  saldoTotal,
}: {
  empenoId: string;
  saldoTotal: number;
}) {
  const [state, formAction, pending] = useActionState(
    registrarPagoEmpenoAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="empeno_id" value={empenoId} />
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="pago_empeno_monto">Monto</Label>
          <Input
            id="pago_empeno_monto"
            name="monto"
            type="number"
            min={0.01}
            step="0.01"
            defaultValue={saldoTotal > 0 ? saldoTotal : ""}
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="pago_empeno_metodo">Método</Label>
          <select id="pago_empeno_metodo" name="metodo_pago" className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm">
            {METODOS_PAGO.map((metodo) => (
              <option key={metodo} value={metodo}>{METODO_PAGO_LABELS[metodo]}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="pago_empeno_fecha">Fecha efectiva</Label>
          <Input id="pago_empeno_fecha" name="fecha_efectiva" type="date" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="pago_empeno_referencia">Referencia</Label>
          <Input id="pago_empeno_referencia" name="referencia" className="h-9" />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="pago_empeno_notas">Notas</Label>
          <Input id="pago_empeno_notas" name="notas" className="h-9" />
        </div>
      </div>
      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar pago
      </Button>
    </form>
  );
}

export function RenovarEmpenoForm({
  empenoId,
  plazoActual,
}: {
  empenoId: string;
  plazoActual: number;
}) {
  const [state, formAction, pending] = useActionState(
    renovarEmpenoAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="empeno_id" value={empenoId} />
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="renovar_plazo">Nuevo plazo (días)</Label>
          <Input id="renovar_plazo" name="nuevo_plazo" type="number" min={1} defaultValue={plazoActual} required className="h-9" />
          <p className="text-text-muted text-xs">
            Debe superar los días restantes para extender el vencimiento.
          </p>
        </div>
        <div className="space-y-1">
          <Label htmlFor="renovar_metodo">Método</Label>
          <select id="renovar_metodo" name="metodo_pago" className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm">
            {METODOS_PAGO.map((metodo) => (
              <option key={metodo} value={metodo}>{METODO_PAGO_LABELS[metodo]}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="renovar_fecha">Fecha efectiva</Label>
          <Input id="renovar_fecha" name="fecha_efectiva" type="date" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="renovar_referencia">Referencia</Label>
          <Input id="renovar_referencia" name="referencia" className="h-9" />
        </div>
      </div>
      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Renovar empeño
      </Button>
    </form>
  );
}

export function RescatarEmpenoForm({ empenoId }: { empenoId: string }) {
  const [state, formAction, pending] = useActionState(
    rescatarEmpenoAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="empeno_id" value={empenoId} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="rescate_nombre">Receptor</Label>
          <Input id="rescate_nombre" name="receptor_nombre" required className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="rescate_documento">Documento</Label>
          <Input id="rescate_documento" name="receptor_documento" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="rescate_telefono">Teléfono</Label>
          <Input id="rescate_telefono" name="receptor_telefono" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="rescate_observaciones">Observaciones</Label>
          <Input id="rescate_observaciones" name="observaciones" className="h-9" />
        </div>
      </div>
      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Rescatar y entregar
      </Button>
    </form>
  );
}

export function PasarRecuperacionForm({ empenoId }: { empenoId: string }) {
  const [state, formAction, pending] = useActionState(
    pasarRecuperacionAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="empeno_id" value={empenoId} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="recuperacion_extra">Monto extra</Label>
          <Input id="recuperacion_extra" name="monto_extra" type="number" min={0} step="0.01" defaultValue={0} className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="recuperacion_limite">Fecha límite</Label>
          <Input id="recuperacion_limite" name="fecha_limite" type="date" required className="h-9" />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="recuperacion_motivo">Motivo</Label>
          <Input id="recuperacion_motivo" name="motivo" required className="h-9" />
        </div>
      </div>
      <Button type="submit" variant="outline" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Pasar a recuperación
      </Button>
    </form>
  );
}

export function PagoRecuperacionForm({
  empenoId,
  totalRecuperacion,
}: {
  empenoId: string;
  totalRecuperacion: number;
}) {
  const [state, formAction, pending] = useActionState(
    pagarRecuperacionAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="empeno_id" value={empenoId} />
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <p className="text-sm">
        Total de recuperación:{" "}
        <strong className="money">{formatCOP(totalRecuperacion)}</strong>
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="pago_rec_metodo">Método</Label>
          <select id="pago_rec_metodo" name="metodo_pago" className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm">
            {METODOS_PAGO.map((metodo) => (
              <option key={metodo} value={metodo}>{METODO_PAGO_LABELS[metodo]}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="pago_rec_fecha">Fecha efectiva</Label>
          <Input id="pago_rec_fecha" name="fecha_efectiva" type="date" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="pago_rec_receptor">Receptor</Label>
          <Input id="pago_rec_receptor" name="receptor_nombre" required className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="pago_rec_documento">Documento</Label>
          <Input id="pago_rec_documento" name="receptor_documento" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="pago_rec_telefono">Teléfono</Label>
          <Input id="pago_rec_telefono" name="receptor_telefono" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="pago_rec_referencia">Referencia</Label>
          <Input id="pago_rec_referencia" name="referencia" className="h-9" />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="pago_rec_observaciones">Observaciones</Label>
          <Input id="pago_rec_observaciones" name="observaciones" className="h-9" />
        </div>
      </div>
      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Pagar recuperación
      </Button>
    </form>
  );
}

export function AdjudicarEmpenoForm({ empenoId }: { empenoId: string }) {
  const [state, formAction, pending] = useActionState(
    adjudicarEmpenoAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="empeno_id" value={empenoId} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="adjudicar_valor">Valor de adjudicación</Label>
          <Input id="adjudicar_valor" name="valor_adjudicacion" type="number" min={0} step="0.01" required className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="adjudicar_precio">Precio de venta</Label>
          <Input id="adjudicar_precio" name="precio_venta" type="number" min={0} step="0.01" defaultValue={0} className="h-9" />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="adjudicar_observaciones">Observaciones</Label>
          <Input id="adjudicar_observaciones" name="observaciones" className="h-9" />
        </div>
      </div>
      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Adjudicar garantía
      </Button>
    </form>
  );
}

export function AnularEmpenoForm({ empenoId }: { empenoId: string }) {
  const [state, formAction, pending] = useActionState(
    anularEmpenoAction,
    initialActionState,
  );
  const [abierto, setAbierto] = useState(false);

  if (!abierto) {
    return (
      <Button type="button" variant="outline" onClick={() => setAbierto(true)}>
        Anular empeño
      </Button>
    );
  }

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="empeno_id" value={empenoId} />
      <Input name="motivo" placeholder="Motivo" required className="h-9 min-w-56 flex-1" />
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "…" : "Confirmar"}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger w-full text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}

export function AnularPagoEmpenoForm({ pagoId }: { pagoId: string }) {
  const [state, formAction, pending] = useActionState(
    anularPagoEmpenoAction,
    initialActionState,
  );
  const [abierto, setAbierto] = useState(false);

  if (!abierto) {
    return (
      <Button type="button" size="sm" variant="outline" onClick={() => setAbierto(true)}>
        Anular
      </Button>
    );
  }

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="pago_id" value={pagoId} />
      <Input name="motivo" placeholder="Motivo" required className="h-8 min-w-40 flex-1" />
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? "…" : "Confirmar"}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger w-full text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}
