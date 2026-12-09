"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

import {
  corregirFechaSchema,
  previewFechaSchema,
  resolverAlertaSchema,
  type EntidadFecha,
} from "./schemas";

export type PreviewFecha = {
  entidad_tipo: EntidadFecha;
  entidad_id: string;
  numero: string | null;
  fecha_actual: string;
  fecha_nueva: string;
  permitido: boolean;
  bloqueos: string[];
  advertencias: string[];
  movimientos_caja: number;
  sesiones_cerradas: number;
  rango: { min: string; max: string };
};

export type ResultadoAccion<T> =
  { ok: true; data: T } | { ok: false; message: string };

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") {
    return "No tienes permiso para esta acción.";
  }

  if (error.code === "40001") {
    return (
      error.message ??
      "La fecha cambió mientras la corregías. Recarga y vuelve a intentar."
    );
  }

  if (error.code === "P0002") {
    return error.message ?? "La operación ya no existe.";
  }

  if (error.code === "22023" || error.code === "23505") {
    return (
      error.message?.replace(/^AUTH_\d+:\s*/, "") ??
      "Revisa los datos ingresados."
    );
  }

  return "No se pudo completar la operación. Intenta de nuevo.";
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function parsePreview(data: unknown): PreviewFecha | null {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return null;
  }

  const raw = data as Record<string, unknown>;

  if (
    typeof raw.fecha_actual !== "string" ||
    typeof raw.fecha_nueva !== "string"
  ) {
    return null;
  }

  const rango =
    raw.rango && typeof raw.rango === "object" && !Array.isArray(raw.rango)
      ? (raw.rango as Record<string, unknown>)
      : {};

  return {
    entidad_tipo: raw.entidad_tipo as EntidadFecha,
    entidad_id: String(raw.entidad_id ?? ""),
    numero: typeof raw.numero === "string" ? raw.numero : null,
    fecha_actual: raw.fecha_actual,
    fecha_nueva: raw.fecha_nueva,
    permitido: raw.permitido === true,
    bloqueos: stringArray(raw.bloqueos),
    advertencias: stringArray(raw.advertencias),
    movimientos_caja: Number(raw.movimientos_caja ?? 0),
    sesiones_cerradas: Number(raw.sesiones_cerradas ?? 0),
    rango: {
      min: typeof rango.min === "string" ? rango.min : "2000-01-01",
      max: typeof rango.max === "string" ? rango.max : raw.fecha_nueva,
    },
  };
}

function revalidarOperacion(tipo: EntidadFecha, id: string) {
  revalidatePath("/trazabilidad");
  revalidatePath("/reportes");
  revalidatePath("/dashboard");
  revalidatePath("/auditoria");

  if (tipo === "venta") {
    revalidatePath(`/ventas/${id}`);
    revalidatePath("/ventas");
  }

  if (tipo === "compra") {
    revalidatePath(`/compras/${id}`);
    revalidatePath("/compras");
  }

  if (tipo === "gasto") {
    revalidatePath("/caja/gastos");
    revalidatePath("/caja");
  }

  if (tipo === "nomina_pago") {
    revalidatePath("/nomina/pagos");
    revalidatePath("/nomina");
  }
}

export async function previsualizarFechaAction(input: {
  entidad_tipo: string;
  entidad_id: string;
  nueva_fecha: string;
}): Promise<ResultadoAccion<PreviewFecha>> {
  await requireRole(["administrador"]);

  const parsed = previewFechaSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Revisa los datos ingresados.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_preview_edicion_fecha", {
    p_entidad_tipo: parsed.data.entidad_tipo,
    p_entidad_id: parsed.data.entidad_id,
    p_nueva_fecha: parsed.data.nueva_fecha,
  });

  if (error) {
    return { ok: false, message: mensajeRpc(error) };
  }

  const preview = parsePreview(data);

  if (!preview) {
    return { ok: false, message: "No se pudo previsualizar la corrección." };
  }

  return { ok: true, data: preview };
}

export async function corregirFechaAction(input: {
  entidad_tipo: string;
  entidad_id: string;
  fecha_actual: string;
  nueva_fecha: string;
  motivo: string;
  idempotency_key: string;
}): Promise<
  ResultadoAccion<{ fecha_nueva: string; movimientos_caja: number }>
> {
  await requireRole(["administrador"]);

  const parsed = corregirFechaSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Revisa los datos ingresados.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_editar_fecha_negocio", {
    p_entidad_tipo: parsed.data.entidad_tipo,
    p_entidad_id: parsed.data.entidad_id,
    p_fecha_actual: parsed.data.fecha_actual,
    p_nueva_fecha: parsed.data.nueva_fecha,
    p_motivo: parsed.data.motivo,
    p_confirmar: true,
    p_idempotency_key: parsed.data.idempotency_key,
  });

  if (error) {
    return { ok: false, message: mensajeRpc(error) };
  }

  const raw =
    data && typeof data === "object" && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : {};

  revalidarOperacion(parsed.data.entidad_tipo, parsed.data.entidad_id);

  return {
    ok: true,
    data: {
      fecha_nueva: String(raw.fecha_nueva ?? parsed.data.nueva_fecha),
      movimientos_caja: Number(raw.movimientos_caja ?? 0),
    },
  };
}

export async function resolverAlertaAction(input: {
  alerta_id: string;
  estado: string;
  justificacion?: string;
}): Promise<ResultadoAccion<{ estado: string }>> {
  await requireRole(["administrador"]);

  const parsed = resolverAlertaSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Revisa los datos ingresados.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_resolver_alerta", {
    p_alerta_id: parsed.data.alerta_id,
    p_estado: parsed.data.estado,
    p_justificacion: parsed.data.justificacion,
  });

  if (error) {
    return { ok: false, message: mensajeRpc(error) };
  }

  const raw =
    data && typeof data === "object" && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : {};

  revalidatePath("/trazabilidad");
  revalidatePath("/auditoria");

  return {
    ok: true,
    data: { estado: String(raw.estado ?? parsed.data.estado) },
  };
}

export async function escanearInconsistenciasAction(): Promise<
  ResultadoAccion<{ nuevas: number; abiertas: number }>
> {
  await requireRole(["administrador"]);

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_detectar_inconsistencias");

  if (error) {
    return { ok: false, message: mensajeRpc(error) };
  }

  const raw =
    data && typeof data === "object" && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : {};

  revalidatePath("/trazabilidad");

  return {
    ok: true,
    data: {
      nuevas: Number(raw.nuevas ?? 0),
      abiertas: Number(raw.abiertas ?? 0),
    },
  };
}
