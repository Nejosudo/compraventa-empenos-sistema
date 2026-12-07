"use client";

import { LoaderCircle } from "lucide-react";
import { useEffect, useState, useActionState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  anularContratoAction,
  archivarPlantillaContratoAction,
  createPlantillaContratoAction,
  generarContratoAction,
  publicarPlantillaContratoAction,
  registrarImpresionContratoAction,
  reintentarContratoAction,
  subirEvidenciaContratoAction,
  updatePlantillaContratoAction,
} from "@/features/contratos/actions";
import {
  TIPOS_CONTRATO,
} from "@/features/contratos/schemas";
import { initialActionState } from "@/lib/action-state";

const TIPO_LABELS: Record<string, string> = {
  EMP: "Empeño",
  VENTA_CON: "Venta con traspaso",
  VENTA_SIN: "Venta sin traspaso",
  COMPRA_CON: "Compra con traspaso",
  COMPRA_SIN: "Compra sin traspaso",
  FIN: "Financiamiento",
  AHO: "Ahorro programado",
  ACTA_ENTREGA: "Acta de entrega",
  ACTA_DEVOLUCION: "Acta de devolución",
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

export function PlantillaContratoForm() {
  const [state, formAction, pending] = useActionState(
    createPlantillaContratoAction,
    initialActionState,
  );
  const [revisada, setRevisada] = useState(false);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.status === "error" && state.message ? (
        <ErrorAlert message={state.message} />
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="plantilla_tipo">Tipo</Label>
          <select
            id="plantilla_tipo"
            name="tipo"
            defaultValue="EMP"
            className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
          >
            {TIPOS_CONTRATO.map((tipo) => (
              <option key={tipo} value={tipo}>
                {TIPO_LABELS[tipo]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="plantilla_nombre">Nombre</Label>
          <Input
            id="plantilla_nombre"
            name="nombre"
            required
            className="h-10"
          />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="plantilla_contenido">Contenido</Label>
          <textarea
            id="plantilla_contenido"
            name="contenido"
            required
            rows={12}
            className="border-input w-full rounded-lg border bg-transparent p-2 font-mono text-xs"
            placeholder={"CONTRATO...\n\nEntre {{local.nombre}} y {{cliente.nombre_completo}}..."}
          />
          <p className="text-text-muted text-xs">
            Usa variables como {"{{cliente.nombre_completo}}"} o{" "}
            {"{{empeno.monto_prestado}}"}. Las tablas y firmas se generan por
            código.
          </p>
        </div>
        <div className="space-y-1">
          <Label htmlFor="plantilla_revisor">Revisor legal</Label>
          <Input
            id="plantilla_revisor"
            name="revisor_nombre"
            className="h-10"
            disabled={!revisada}
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="revisada_legal"
            value="true"
            checked={revisada}
            onChange={(event) => setRevisada(event.target.checked)}
          />
          Revisada por un abogado
        </label>
      </div>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Crear plantilla
      </Button>
    </form>
  );
}

export function EditarPlantillaContratoForm({
  plantilla,
}: {
  plantilla: {
    id: string;
    tipo: string;
    nombre: string;
    contenido: string;
    revisada_legal: boolean;
    revisor_nombre: string | null;
  };
}) {
  const [state, formAction, pending] = useActionState(
    updatePlantillaContratoAction,
    initialActionState,
  );
  const [revisada, setRevisada] = useState(plantilla.revisada_legal);

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="plantilla_id" value={plantilla.id} />
      <input type="hidden" name="tipo" value={plantilla.tipo} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="edit_plantilla_nombre">Nombre</Label>
          <Input
            id="edit_plantilla_nombre"
            name="nombre"
            defaultValue={plantilla.nombre}
            required
            className="h-10"
          />
        </div>
        <div className="space-y-1">
          <Label>Tipo</Label>
          <p className="border-border rounded-lg border px-2.5 py-2 text-sm">
            {TIPO_LABELS[plantilla.tipo] ?? plantilla.tipo}
          </p>
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="edit_plantilla_contenido">Contenido</Label>
          <textarea
            id="edit_plantilla_contenido"
            name="contenido"
            defaultValue={plantilla.contenido}
            required
            rows={18}
            className="border-input w-full rounded-lg border bg-transparent p-2 font-mono text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="edit_plantilla_revisor">Revisor legal</Label>
          <Input
            id="edit_plantilla_revisor"
            name="revisor_nombre"
            defaultValue={plantilla.revisor_nombre ?? ""}
            className="h-10"
            disabled={!revisada}
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="revisada_legal"
            value="true"
            checked={revisada}
            onChange={(event) => setRevisada(event.target.checked)}
          />
          Revisada por un abogado
        </label>
      </div>
      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Guardar nueva versión
      </Button>
    </form>
  );
}

export function PublicarPlantillaContratoForm({
  plantillaId,
}: {
  plantillaId: string;
}) {
  const [state, formAction, pending] = useActionState(
    publicarPlantillaContratoAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-2" noValidate>
      <input type="hidden" name="plantilla_id" value={plantillaId} />
      <Input
        name="revisor_nombre"
        placeholder="Nombre del abogado que revisó"
        required
        className="h-9"
      />
      <Button type="submit" variant="outline" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Publicar con revisión legal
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

export function ArchivarPlantillaContratoForm({
  plantillaId,
}: {
  plantillaId: string;
}) {
  const [state, formAction, pending] = useActionState(
    archivarPlantillaContratoAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="plantilla_id" value={plantillaId} />
      <Input name="motivo" placeholder="Motivo (opcional)" className="h-9 w-56" />
      <Button type="submit" variant="outline" size="sm" disabled={pending}>
        {pending ? "…" : "Archivar"}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger w-full text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}

export function GenerarContratoBoton({
  tipo,
  entidadTipo,
  entidadId,
  label = "Generar contrato",
}: {
  tipo: string;
  entidadTipo: string;
  entidadId: string;
  label?: string;
}) {
  const [state, formAction, pending] = useActionState(
    generarContratoAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [aceptacion, setAceptacion] = useState(true);

  return (
    <form action={formAction} className="space-y-2" noValidate>
      <input type="hidden" name="tipo" value={tipo} />
      <input type="hidden" name="entidad_tipo" value={entidadTipo} />
      <input type="hidden" name="entidad_id" value={entidadId} />
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      <input type="hidden" name="aceptacion" value={String(aceptacion)} />
      <label className="flex items-center gap-2 text-xs">
        <input
          type="checkbox"
          checked={aceptacion}
          onChange={(event) => setAceptacion(event.target.checked)}
        />
        El cliente aceptó y firmó
      </label>
      <Button type="submit" variant="outline" className="h-10" disabled={pending || !aceptacion}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        {label}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger max-w-64 text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}

export function BotonImprimirContrato({
  contratoId,
  copia = false,
}: {
  contratoId: string;
  copia?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    registrarImpresionContratoAction,
    initialActionState,
  );

  useEffect(() => {
    if (state.status !== "success") return;
    let banner: HTMLDivElement | null = null;
    let style: HTMLStyleElement | null = null;

    if (copia) {
      banner = document.createElement("div");
      banner.id = "copia-impresion";
      banner.textContent = "COPIA";
      Object.assign(banner.style, {
        position: "fixed",
        top: "120px",
        left: "0",
        right: "0",
        display: "none",
        justifyContent: "center",
        zIndex: "9999",
        color: "#000",
        fontFamily: "Arial, sans-serif",
        fontSize: "42px",
        fontWeight: "900",
        letterSpacing: "10px",
        opacity: "0.7",
        transform: "rotate(-8deg)",
      } as Partial<CSSStyleDeclaration>);
      style = document.createElement("style");
      style.textContent =
        "@media print { #copia-impresion { display: flex !important; } }";
      document.body.append(style, banner);
    }

    window.print();

    const limpiar = () => {
      banner?.remove();
      style?.remove();
    };
    window.addEventListener("afterprint", limpiar, { once: true });

    return () => {
      window.removeEventListener("afterprint", limpiar);
      limpiar();
    };
  }, [state, copia]);

  return (
    <form action={formAction} className="print:hidden">
      <input type="hidden" name="contrato_id" value={contratoId} />
      <input type="hidden" name="copia" value={String(copia)} />
      <Button
        type="submit"
        variant="outline"
        className="h-10"
        disabled={pending}
      >
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        {copia ? "Imprimir copia" : "Imprimir"}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}

export function SubirEvidenciaContratoForm({
  contratoId,
}: {
  contratoId: string;
}) {
  const [state, formAction, pending] = useActionState(
    subirEvidenciaContratoAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="contrato_id" value={contratoId} />
      <Input
        name="evidencia"
        type="file"
        accept="application/pdf,image/png,image/jpeg"
        required
        className="h-10"
      />
      <Button type="submit" variant="outline" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Subir evidencia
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

export function ReintentarContratoForm({
  contratoId,
}: {
  contratoId: string;
}) {
  const [state, formAction, pending] = useActionState(
    reintentarContratoAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="contrato_id" value={contratoId} />
      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Reintentar PDF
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

export function AnularContratoForm({
  contratoId,
}: {
  contratoId: string;
}) {
  const [state, formAction, pending] = useActionState(
    anularContratoAction,
    initialActionState,
  );
  const [abierto, setAbierto] = useState(false);

  if (!abierto) {
    return (
      <Button type="button" variant="outline" onClick={() => setAbierto(true)}>
        Anular contrato
      </Button>
    );
  }

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="contrato_id" value={contratoId} />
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
