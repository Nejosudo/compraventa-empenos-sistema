"use client";

import { LoaderCircle, Plus, Trash2 } from "lucide-react";
import { useActionState, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  anularPagoNominaAction,
  createTrabajadorAction,
  registrarPagoNominaAction,
  updateTrabajadorAction,
} from "@/features/nomina/actions";
import {
  aplicarSalarioBase,
  type ConceptoNomina,
} from "@/features/nomina/utils";
import { initialActionState } from "@/lib/action-state";
import { formatCOP } from "@/lib/money";
import { METODOS_PAGO, METODO_PAGO_LABELS } from "@/lib/pagos";

const HOY = new Date().toISOString().slice(0, 10);
const INICIO_MES = `${HOY.slice(0, 7)}-01`;

export function TrabajadorForm() {
  const [state, formAction, pending] = useActionState(
    createTrabajadorAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos crear el trabajador</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-sm">{state.message}</p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="trab_nombre">Nombre</Label>
          <Input id="trab_nombre" name="nombre" required className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="trab_documento">Documento</Label>
          <Input id="trab_documento" name="documento" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="trab_cargo">Cargo</Label>
          <Input id="trab_cargo" name="cargo" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="trab_salario">Salario base</Label>
          <Input
            id="trab_salario"
            name="salario_base"
            type="number"
            min={0}
            step="0.01"
            defaultValue={0}
            className="h-9"
          />
        </div>
      </div>

      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Crear trabajador
      </Button>
    </form>
  );
}

export function TrabajadorEditForm({
  trabajador,
}: {
  trabajador: {
    id: string;
    nombre: string;
    documento: string | null;
    cargo: string | null;
    salario_base: number;
    activo: boolean;
  };
}) {
  const [state, formAction, pending] = useActionState(
    updateTrabajadorAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="trabajador_id" value={trabajador.id} />
      <Input
        name="nombre"
        defaultValue={trabajador.nombre}
        required
        aria-label="Nombre"
        className="h-8 w-44"
      />
      <Input
        name="documento"
        defaultValue={trabajador.documento ?? ""}
        aria-label="Documento"
        className="h-8 w-32"
      />
      <Input
        name="cargo"
        defaultValue={trabajador.cargo ?? ""}
        aria-label="Cargo"
        className="h-8 w-36"
      />
      <Input
        name="salario_base"
        type="number"
        min={0}
        step="0.01"
        defaultValue={trabajador.salario_base}
        aria-label="Salario base"
        className="h-8 w-32"
      />
      <label className="flex items-center gap-1 text-xs">
        <input
          type="checkbox"
          name="activo"
          value="true"
          defaultChecked={trabajador.activo}
        />
        Activo
      </label>
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Guardar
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

export function PagoNominaForm({
  trabajadores,
}: {
  trabajadores: Array<{
    id: string;
    nombre: string;
    activo: boolean;
    salario_base: number;
  }>;
}) {
  const [state, formAction, pending] = useActionState(
    registrarPagoNominaAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [trabajadorId, setTrabajadorId] = useState("");
  const [conceptos, setConceptos] = useState<ConceptoNomina[]>([
    { concepto: "Salario", monto: "" },
  ]);
  const total = conceptos.reduce(
    (acc, concepto) => acc + Number(concepto.monto || 0),
    0,
  );

  function actualizar(
    index: number,
    campo: keyof ConceptoNomina,
    valor: string,
  ) {
    setConceptos((actuales) =>
      actuales.map((concepto, i) =>
        i === index ? { ...concepto, [campo]: valor } : concepto,
      ),
    );
  }

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      <input type="hidden" name="conceptos" value={JSON.stringify(conceptos)} />

      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos registrar la nómina</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-sm">{state.message}</p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="pago_trabajador">Trabajador</Label>
          <select
            id="pago_trabajador"
            name="trabajador_id"
            required
            value={trabajadorId}
            onChange={(event) => {
              const value = event.target.value;
              setTrabajadorId(value);
              const trabajador = trabajadores.find(
                (item) => item.id === value,
              );
              if (trabajador) {
                setConceptos((actuales) =>
                  aplicarSalarioBase(actuales, trabajador.salario_base),
                );
              }
            }}
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            <option value="">Selecciona un trabajador</option>
            {trabajadores
              .filter((trabajador) => trabajador.activo)
              .map((trabajador) => (
                <option key={trabajador.id} value={trabajador.id}>
                  {trabajador.nombre}
                </option>
              ))}
          </select>
          <p className="text-text-muted text-xs">
            Al seleccionar, el concepto Salario se completa con el salario base.
            Puedes cambiarlo.
          </p>
        </div>
        <div className="space-y-1">
          <Label htmlFor="pago_metodo">Método de pago</Label>
          <select
            id="pago_metodo"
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
          <Label htmlFor="pago_inicio">Período desde</Label>
          <Input
            id="pago_inicio"
            name="periodo_inicio"
            type="date"
            defaultValue={INICIO_MES}
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="pago_fin">Período hasta</Label>
          <Input
            id="pago_fin"
            name="periodo_fin"
            type="date"
            defaultValue={HOY}
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="pago_fecha">Fecha efectiva</Label>
          <Input
            id="pago_fecha"
            name="fecha_efectiva"
            type="date"
            defaultValue={HOY}
            className="h-9"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Conceptos y divisiones</Label>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              setConceptos((actuales) => [
                ...actuales,
                { concepto: "", monto: "" },
              ])
            }
          >
            <Plus aria-hidden="true" />
            Agregar
          </Button>
        </div>
        {conceptos.map((concepto, index) => (
          <div
            key={index}
            className="grid gap-2 sm:grid-cols-[1fr_140px_auto]"
          >
            <Input
              placeholder="Concepto"
              value={concepto.concepto}
              onChange={(event) =>
                actualizar(index, "concepto", event.target.value)
              }
              className="h-9"
            />
            <Input
              type="number"
              min={0.01}
              step="0.01"
              placeholder="Monto"
              value={concepto.monto}
              onChange={(event) =>
                actualizar(index, "monto", event.target.value)
              }
              className="h-9"
            />
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={conceptos.length === 1}
              onClick={() =>
                setConceptos((actuales) =>
                  actuales.filter((_, i) => i !== index),
                )
              }
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </div>
        ))}
        <p className="text-text-muted text-xs">
          Total a pagar: {formatCOP(total)}
        </p>
      </div>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar pago
      </Button>
    </form>
  );
}

export function AnularPagoNominaForm({ pagoId }: { pagoId: string }) {
  const [state, formAction, pending] = useActionState(
    anularPagoNominaAction,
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
      <Input
        name="motivo"
        placeholder="Motivo"
        required
        className="h-8 min-w-40 flex-1"
      />
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? "…" : "Confirmar"}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger w-full text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}
