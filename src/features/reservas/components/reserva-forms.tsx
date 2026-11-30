"use client";

import { LoaderCircle, Plus, Trash2 } from "lucide-react";
import { useActionState, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ClienteOpcion } from "@/features/compras/queries";
import {
  cancelarReservaAction,
  convertirReservaAction,
  createReservaAction,
  extenderReservaAction,
  verificarPagoReservaAction,
} from "@/features/reservas/actions";
import type { ArticuloVendible } from "@/features/ventas/queries";
import { initialActionState } from "@/lib/action-state";
import { formatCOP } from "@/lib/money";
import { METODOS_PAGO, METODO_PAGO_LABELS } from "@/lib/pagos";

const HOY = new Date().toISOString().slice(0, 10);

export function ReservaForm({
  clientes,
  articulos,
}: {
  clientes: ClienteOpcion[];
  articulos: ArticuloVendible[];
}) {
  const [state, formAction, pending] = useActionState(
    createReservaAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [articuloId, setArticuloId] = useState("");
  const [abono, setAbono] = useState("");
  const articulo = articulos.find((item) => item.id === articuloId);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />

      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos crear la reserva</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="reserva_cliente">Cliente</Label>
          <select
            id="reserva_cliente"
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
          <Label htmlFor="reserva_articulo">Artículo disponible</Label>
          <select
            id="reserva_articulo"
            name="articulo_id"
            required
            value={articuloId}
            onChange={(event) => {
              const value = event.target.value;
              setArticuloId(value);
              const seleccionado = articulos.find((item) => item.id === value);
              if (seleccionado) {
                setAbono(String(Math.round(seleccionado.precio_venta * 0.2)));
              }
            }}
            className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
          >
            <option value="">Selecciona un artículo</option>
            {articulos.map((item) => (
              <option key={item.id} value={item.id}>
                {item.codigo_interno} · {item.descripcion}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="reserva_abono">Abono</Label>
          <Input
            id="reserva_abono"
            name="monto_abono"
            type="number"
            min={0.01}
            step="0.01"
            required
            value={abono}
            onChange={(event) => setAbono(event.target.value)}
            className="h-10"
          />
          {articulo ? (
            <p className="text-text-muted text-xs">
              Precio del artículo: {formatCOP(articulo.precio_venta)}
            </p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="reserva_fecha">Fecha límite</Label>
          <Input
            id="reserva_fecha"
            name="fecha_limite"
            type="date"
            min={HOY}
            defaultValue={HOY}
            required
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="reserva_metodo">Método del abono</Label>
          <select
            id="reserva_metodo"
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
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="reserva_condiciones">Condiciones</Label>
          <textarea
            id="reserva_condiciones"
            name="condiciones"
            rows={2}
            className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
          />
        </div>
      </div>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Crear reserva
      </Button>
    </form>
  );
}

type Pago = { monto: string; metodo_pago: string; referencia: string };

export function ConvertirReservaForm({
  reservaId,
  total,
  abono,
  estadoVerificacion,
  esAdmin,
}: {
  reservaId: string;
  total: number;
  abono: number;
  estadoVerificacion: string;
  esAdmin: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    convertirReservaAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const restante = Math.max(0, total - abono);
  const [pagos, setPagos] = useState<Pago[]>([
    { monto: String(restante), metodo_pago: "efectivo", referencia: "" },
  ]);
  const suma = pagos.reduce((acc, pago) => acc + Number(pago.monto || 0), 0);
  const pendienteVerificacion =
    estadoVerificacion === "pendiente" || estadoVerificacion === "rechazado";

  function actualizar(index: number, campo: keyof Pago, valor: string) {
    setPagos((actuales) =>
      actuales.map((pago, i) =>
        i === index ? { ...pago, [campo]: valor } : pago,
      ),
    );
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="reserva_id" value={reservaId} />
      <input type="hidden" name="pagos" value={JSON.stringify(pagos)} />
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />

      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos convertir la reserva</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      {pendienteVerificacion ? (
        <div className="border-warning-border bg-warning-surface rounded-xl border p-3 text-sm text-warning">
          El abono de la reserva está {estadoVerificacion}. Verifícalo antes de
          convertir.
        </div>
      ) : null}

      <div className="grid gap-2 text-sm sm:grid-cols-3">
        <p>
          <span className="text-text-muted">Total: </span>
          {formatCOP(total)}
        </p>
        <p>
          <span className="text-text-muted">Abono: </span>
          {formatCOP(abono)}
        </p>
        <p>
          <span className="text-text-muted">Saldo: </span>
          {formatCOP(restante)}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Pagos del saldo restante</Label>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              setPagos((actuales) => [
                ...actuales,
                { monto: "", metodo_pago: "efectivo", referencia: "" },
              ])
            }
          >
            <Plus aria-hidden="true" />
            Agregar
          </Button>
        </div>
        {pagos.map((pago, index) => (
          <div
            key={index}
            className="grid gap-2 sm:grid-cols-[140px_140px_1fr_auto]"
          >
            <select
              value={pago.metodo_pago}
              onChange={(event) =>
                actualizar(index, "metodo_pago", event.target.value)
              }
              className="border-input h-9 rounded-lg border bg-transparent px-2 text-sm"
            >
              {METODOS_PAGO.map((metodo) => (
                <option key={metodo} value={metodo}>
                  {METODO_PAGO_LABELS[metodo]}
                </option>
              ))}
            </select>
            <Input
              type="number"
              min={0.01}
              step="0.01"
              placeholder="Monto"
              value={pago.monto}
              onChange={(event) =>
                actualizar(index, "monto", event.target.value)
              }
              className="h-9"
            />
            <Input
              placeholder="Referencia"
              value={pago.referencia}
              onChange={(event) =>
                actualizar(index, "referencia", event.target.value)
              }
              className="h-9"
            />
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={pagos.length === 1}
              onClick={() =>
                setPagos((actuales) =>
                  actuales.filter((_, i) => i !== index),
                )
              }
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </div>
        ))}
        <p
          className={
            Math.abs(suma - restante) < 0.01
              ? "text-success text-xs"
              : "text-danger text-xs"
          }
        >
          Pagos {formatCOP(suma)} de {formatCOP(restante)}
        </p>
      </div>

      {esAdmin ? (
        <div className="space-y-2">
          <Label htmlFor="reserva_autorizacion">
            Motivo de autorización (si la venta requiere autorización)
          </Label>
          <Input
            id="reserva_autorizacion"
            name="autorizacion_motivo"
            placeholder="Pérdida, margen bajo u otra justificación"
            className="h-10"
          />
          <p className="text-text-muted text-xs">
            Si el sistema detecta pérdida o margen bajo, este motivo es
            obligatorio para convertir la reserva.
          </p>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="reserva_observaciones">Observaciones</Label>
        <textarea
          id="reserva_observaciones"
          name="observaciones"
          rows={2}
          className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
        />
      </div>

      <Button
        type="submit"
        className="h-10"
        disabled={pending || pendienteVerificacion}
      >
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Convertir en venta
      </Button>
    </form>
  );
}

export function CancelarReservaForm({ reservaId }: { reservaId: string }) {
  const [state, formAction, pending] = useActionState(
    cancelarReservaAction,
    initialActionState,
  );
  const [abierto, setAbierto] = useState(false);

  if (!abierto) {
    return (
      <Button type="button" variant="outline" onClick={() => setAbierto(true)}>
        Cancelar reserva
      </Button>
    );
  }

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="reserva_id" value={reservaId} />
      <Input
        name="motivo"
        placeholder="Motivo de cancelación"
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

export function ExtenderReservaForm({ reservaId }: { reservaId: string }) {
  const [state, formAction, pending] = useActionState(
    extenderReservaAction,
    initialActionState,
  );
  const [abierto, setAbierto] = useState(false);

  if (!abierto) {
    return (
      <Button type="button" variant="outline" onClick={() => setAbierto(true)}>
        Prorrogar
      </Button>
    );
  }

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="reserva_id" value={reservaId} />
      <Input type="date" name="nueva_fecha" required className="h-9" />
      <Input
        name="motivo"
        placeholder="Motivo"
        required
        className="h-9 min-w-48 flex-1"
      />
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "…" : "Guardar"}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger w-full text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}

export function VerificarPagoReservaForm({ reservaId }: { reservaId: string }) {
  const [state, formAction, pending] = useActionState(
    verificarPagoReservaAction,
    initialActionState,
  );
  const [resultado, setResultado] = useState("verificado");

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="reserva_id" value={reservaId} />
      <select
        name="estado"
        value={resultado}
        onChange={(event) => setResultado(event.target.value)}
        className="border-input h-8 rounded-lg border bg-transparent px-2 text-xs"
      >
        <option value="verificado">Verificar</option>
        <option value="rechazado">Rechazar</option>
      </select>
      <Input
        name="nota"
        required={resultado === "rechazado"}
        placeholder={
          resultado === "rechazado"
            ? "Motivo del rechazo"
            : "Justificación si no hay comprobante"
        }
        className="h-8 min-w-56 flex-1"
      />
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "…" : "Guardar"}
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
