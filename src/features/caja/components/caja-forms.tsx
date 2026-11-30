"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  abrirCajaAction,
  anularGastoAction,
  cerrarCajaAction,
  registrarGastoAction,
  registrarMovimientoAction,
} from "@/features/caja/actions";
import type { UltimoCierreCaja } from "@/features/caja/queries";
import { CATEGORIAS_CAJA } from "@/features/caja/schemas";
import type { CajaActual } from "@/features/caja/queries";
import { initialActionState } from "@/lib/action-state";
import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatCOP } from "@/lib/money";
import { METODOS_PAGO, METODO_PAGO_LABELS } from "@/lib/pagos";

const CATEGORIA_LABELS: Record<string, string> = {
  empeno: "Empeño",
  venta: "Venta",
  compra: "Compra",
  financiamiento: "Financiamiento",
  ahorro: "Ahorro",
  gasto: "Gasto",
  nomina: "Nómina",
  traspaso: "Traspaso",
  otro: "Otro",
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

export function AbrirCajaForm({
  ultimoCierre,
}: {
  ultimoCierre: UltimoCierreCaja | null;
}) {
  const [state, formAction, pending] = useActionState(
    abrirCajaAction,
    initialActionState,
  );
  const recomendado = Number(ultimoCierre?.saldo_contado ?? 0);
  const [saldo, setSaldo] = useState(String(recomendado));
  const [justificacion, setJustificacion] = useState("");
  const saldoNumero = Number(saldo || 0);
  const difiere = saldoNumero !== recomendado;

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.status === "error" && state.message ? (
        <ErrorAlert message={state.message} />
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-sm">{state.message}</p>
      ) : null}

      {ultimoCierre ? (
        <div className="border-info-border bg-info-surface space-y-1 rounded-xl border p-3 text-sm text-info">
          <p className="font-medium">
            Último cierre: {formatBusinessDate(ultimoCierre.fecha)}
            {ultimoCierre.fecha_cierre
              ? ` · ${formatDateTime(ultimoCierre.fecha_cierre)}`
              : ""}
          </p>
          <p>
            Saldo contado: {formatCOP(ultimoCierre.saldo_contado ?? 0)} ·
            Diferencia: {formatCOP(ultimoCierre.diferencia ?? 0)}
          </p>
          <p>
            Saldo recomendado para abrir:{" "}
            {formatCOP(ultimoCierre.saldo_contado ?? 0)}
          </p>
        </div>
      ) : (
        <p className="text-text-muted text-sm">
          No hay cierres anteriores. Puedes iniciar con 0 o con el efectivo
          disponible.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="saldo_apertura">Saldo inicial en efectivo</Label>
          <Input
            id="saldo_apertura"
            name="saldo_apertura"
            type="number"
            min={0}
            step="0.01"
            required
            value={saldo}
            onChange={(event) => setSaldo(event.target.value)}
            className="h-10"
          />
          {difiere ? (
            <button
              type="button"
              className="text-info text-xs underline underline-offset-2"
              onClick={() => {
                setSaldo(String(recomendado));
                setJustificacion("");
              }}
            >
              Usar el saldo recomendado
            </button>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="justificacion">
            Justificación del cambio
            {difiere ? " (obligatoria)" : " (opcional)"}
          </Label>
          <Input
            id="justificacion"
            name="justificacion"
            value={justificacion}
            onChange={(event) => setJustificacion(event.target.value)}
            required={difiere}
            className="h-10"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="observaciones_apertura">Observaciones</Label>
          <Input
            id="observaciones_apertura"
            name="observaciones"
            className="h-10"
          />
        </div>
      </div>

      {difiere ? (
        <p className="text-warning text-xs">
          El saldo ingresado difiere del recomendado. Escribe la justificación
          para poder abrir la caja.
        </p>
      ) : null}

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Abrir caja
      </Button>
    </form>
  );
}

export function MovimientoCajaForm({ esAdmin }: { esAdmin: boolean }) {
  const [state, formAction, pending] = useActionState(
    registrarMovimientoAction,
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

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="mov_tipo">Tipo</Label>
          <select
            id="mov_tipo"
            name="tipo"
            className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
          >
            <option value="ingreso">Ingreso</option>
            <option value="egreso">Egreso</option>
            {esAdmin ? <option value="ajuste">Ajuste</option> : null}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="mov_categoria">Categoría</Label>
          <select
            id="mov_categoria"
            name="categoria"
            className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
          >
            {CATEGORIAS_CAJA.map((categoria) => (
              <option key={categoria} value={categoria}>
                {CATEGORIA_LABELS[categoria]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="mov_monto">Monto</Label>
          <Input
            id="mov_monto"
            name="monto"
            type="number"
            min={0.01}
            step="0.01"
            required
            className="h-10"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="mov_metodo">Método</Label>
          <select
            id="mov_metodo"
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
        <div className="space-y-1">
          <Label htmlFor="mov_fecha">Fecha efectiva</Label>
          <Input
            id="mov_fecha"
            name="fecha_efectiva"
            type="date"
            className="h-10"
          />
        </div>
        <div className="space-y-1 sm:col-span-2 lg:col-span-1">
          <Label htmlFor="mov_descripcion">Descripción</Label>
          <Input
            id="mov_descripcion"
            name="descripcion"
            required
            className="h-10"
          />
        </div>
      </div>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar movimiento
      </Button>
    </form>
  );
}

export function CerrarCajaForm({ caja }: { caja: CajaActual }) {
  const [state, formAction, pending] = useActionState(
    cerrarCajaAction,
    initialActionState,
  );
  const [contado, setContado] = useState("");

  const esperado = Number(caja.saldo_esperado ?? 0);
  const diferencia = contado === "" ? null : Number(contado) - esperado;

  if (!caja.sesion_id) {
    return null;
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="sesion_id" value={caja.sesion_id} />

      {state.status === "error" && state.message ? (
        <ErrorAlert message={state.message} />
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-sm">{state.message}</p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>Saldo esperado</Label>
          <p className="money text-lg font-semibold">
            {esperado.toLocaleString("es-CO", {
              style: "currency",
              currency: "COP",
              maximumFractionDigits: 0,
            })}
          </p>
        </div>
        <div className="space-y-1">
          <Label htmlFor="saldo_contado">Efectivo contado</Label>
          <Input
            id="saldo_contado"
            name="saldo_contado"
            type="number"
            min={0}
            step="0.01"
            required
            value={contado}
            onChange={(event) => setContado(event.target.value)}
            className="h-10"
          />
        </div>
        {diferencia !== null ? (
          <p
            className={
              diferencia === 0
                ? "text-success text-sm"
                : "text-danger text-sm"
            }
          >
            Diferencia: {diferencia.toLocaleString("es-CO")}
          </p>
        ) : null}
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="observaciones_cierre">
            Observaciones / justificación de diferencia
          </Label>
          <textarea
            id="observaciones_cierre"
            name="observaciones"
            rows={3}
            className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
          />
        </div>
      </div>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Cerrar caja
      </Button>
    </form>
  );
}

export function GastoForm({
  tipos,
}: {
  tipos: Array<{ id: string; nombre: string }>;
}) {
  const [state, formAction, pending] = useActionState(
    registrarGastoAction,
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
        <div className="space-y-1">
          <Label htmlFor="gasto_tipo">Tipo de gasto</Label>
          <select
            id="gasto_tipo"
            name="tipo_gasto_id"
            required
            className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
          >
            <option value="">Selecciona un tipo</option>
            {tipos.map((tipo) => (
              <option key={tipo.id} value={tipo.id}>
                {tipo.nombre}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="gasto_monto">Monto</Label>
          <Input
            id="gasto_monto"
            name="monto"
            type="number"
            min={0.01}
            step="0.01"
            required
            className="h-10"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="gasto_metodo">Método</Label>
          <select
            id="gasto_metodo"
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
        <div className="space-y-1">
          <Label htmlFor="gasto_fecha">Fecha efectiva</Label>
          <Input
            id="gasto_fecha"
            name="fecha_efectiva"
            type="date"
            className="h-10"
          />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="gasto_descripcion">Descripción</Label>
          <Input
            id="gasto_descripcion"
            name="descripcion"
            required
            className="h-10"
          />
        </div>
      </div>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar gasto
      </Button>
    </form>
  );
}

export function AnularGastoForm({ gastoId }: { gastoId: string }) {
  const [state, formAction, pending] = useActionState(
    anularGastoAction,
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
      <input type="hidden" name="gasto_id" value={gastoId} />
      <Input
        name="motivo"
        placeholder="Motivo"
        required
        className="h-8 min-w-40 flex-1"
      />
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? "…" : "Confirmar anulación"}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger w-full text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}
