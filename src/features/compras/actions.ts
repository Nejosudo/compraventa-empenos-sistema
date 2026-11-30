"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/guards";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import {
  anularCompraSchema,
  compraExistenteSchema,
  compraSchema,
  inversionSchema,
  verificarPagoCompraSchema,
} from "./schemas";

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") return "No tienes permiso para esta acción.";
  if (error.code === "23505") return "Ya existe un registro con esos datos.";
  if (error.code === "22023" || error.code === "23514") {
    return error.message?.replace(/^AUTH_\d+:\s*/, "") ?? "Datos inválidos.";
  }
  return "No se pudo completar la operación. Intenta de nuevo.";
}

async function requireComprasAccess() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    redirect("/dashboard");
  }

  return ctx;
}

export async function createCompraAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireComprasAccess();
  const modo = formData.get("modo") === "existente" ? "existente" : "nuevo";

  if (modo === "existente") {
    const parsed = compraExistenteSchema.safeParse({
      cliente_id: formData.get("cliente_id"),
      articulo_id: formData.get("articulo_id"),
      precio_compra: formData.get("precio_compra"),
      metodo_pago: formData.get("metodo_pago"),
      referencia: formData.get("referencia"),
      con_traspaso: formData.get("con_traspaso"),
      costo_traspaso: formData.get("costo_traspaso"),
      nota_traspaso: formData.get("nota_traspaso"),
      observaciones_compra: formData.get("observaciones_compra"),
      idempotency_key: formData.get("idempotency_key"),
    });

    if (!parsed.success) {
      return {
        status: "error",
        message: "Revisa los datos de la compra.",
        fields: fieldErrors(parsed.error),
      };
    }

    const supabase = await createClient();
    const { data: compraId, error } = await supabase.rpc(
      "fn_registrar_compra_existente",
      {
        p_cliente_id: parsed.data.cliente_id,
        p_articulo_id: parsed.data.articulo_id,
        p_precio_compra: parsed.data.precio_compra,
        p_metodo_pago: parsed.data.metodo_pago,
        p_referencia: parsed.data.referencia,
        p_con_traspaso: parsed.data.con_traspaso,
        p_costo_traspaso: parsed.data.costo_traspaso,
        p_nota_traspaso: parsed.data.nota_traspaso,
        p_observaciones: parsed.data.observaciones_compra,
        p_idempotency_key: parsed.data.idempotency_key,
      },
    );

    if (error || !compraId) {
      return {
        status: "error",
        message: error ? mensajeRpc(error) : "No se pudo registrar la compra.",
      };
    }

    revalidatePath("/compras");
    revalidatePath("/inventario");
    revalidatePath("/caja");
    revalidatePath("/auditoria");
    redirect(`/compras/${compraId}`);
  }

  const parsed = compraSchema.safeParse({
    cliente_id: formData.get("cliente_id"),
    precio_compra: formData.get("precio_compra"),
    metodo_pago: formData.get("metodo_pago"),
    referencia: formData.get("referencia"),
    con_traspaso: formData.get("con_traspaso"),
    costo_traspaso: formData.get("costo_traspaso"),
    nota_traspaso: formData.get("nota_traspaso"),
    observaciones_compra: formData.get("observaciones_compra"),
    idempotency_key: formData.get("idempotency_key"),
    categoria_id: formData.get("categoria_id"),
    descripcion: formData.get("descripcion"),
    marca: formData.get("marca"),
    modelo: formData.get("modelo"),
    linea: formData.get("linea"),
    anio: formData.get("anio"),
    color: formData.get("color"),
    serial: formData.get("serial"),
    placa: formData.get("placa"),
    condicion: formData.get("condicion"),
    ubicacion: formData.get("ubicacion"),
    valor_avaluo: formData.get("valor_avaluo") || 0,
    precio_venta: formData.get("precio_venta") || 0,
    fecha_ingreso: formData.get("fecha_ingreso"),
    observaciones: formData.get("observaciones"),
    vehiculo_tipo: formData.get("vehiculo_tipo"),
    vehiculo_motor: formData.get("vehiculo_motor"),
    vehiculo_chasis: formData.get("vehiculo_chasis"),
    vehiculo_cilindraje: formData.get("vehiculo_cilindraje"),
    vehiculo_soat: formData.get("vehiculo_soat"),
    vehiculo_tecnomecanica: formData.get("vehiculo_tecnomecanica"),
    vehiculo_propietario: formData.get("vehiculo_propietario"),
    vehiculo_documento: formData.get("vehiculo_documento"),
    vehiculo_prenda: formData.get("vehiculo_prenda"),
    vehiculo_limitaciones: formData.get("vehiculo_limitaciones"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos de la compra.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const tieneVehiculo =
    Boolean(data.vehiculo_tipo) ||
    Boolean(data.vehiculo_motor) ||
    Boolean(data.vehiculo_chasis) ||
    Boolean(data.vehiculo_soat) ||
    Boolean(data.vehiculo_tecnomecanica) ||
    Boolean(data.vehiculo_propietario) ||
    Boolean(data.placa);

  const articulo = {
    categoria_id: data.categoria_id,
    descripcion: data.descripcion,
    marca: data.marca,
    modelo: data.modelo,
    linea: data.linea,
    anio: data.anio,
    color: data.color,
    serial: data.serial,
    placa: data.placa,
    condicion: data.condicion,
    ubicacion: data.ubicacion,
    valor_avaluo: data.valor_avaluo,
    precio_venta: data.precio_venta,
    fecha_ingreso: data.fecha_ingreso,
    observaciones: data.observaciones,
    vehiculo: tieneVehiculo
      ? {
          tipo: data.vehiculo_tipo ?? "carro",
          placa: data.placa,
          motor: data.vehiculo_motor,
          chasis: data.vehiculo_chasis,
          cilindraje: data.vehiculo_cilindraje,
          soat_vencimiento: data.vehiculo_soat,
          tecnomecanica_vencimiento: data.vehiculo_tecnomecanica,
          propietario_registral: data.vehiculo_propietario,
          documento_propietario: data.vehiculo_documento,
          prenda: data.vehiculo_prenda,
          limitaciones: data.vehiculo_limitaciones,
        }
      : undefined,
  };

  const supabase = await createClient();
  const { data: compraId, error } = await supabase.rpc("fn_registrar_compra", {
    p_cliente_id: data.cliente_id,
    p_precio_compra: data.precio_compra,
    p_metodo_pago: data.metodo_pago,
    p_articulo: articulo,
    p_fecha_efectiva: data.fecha_ingreso,
    p_referencia: data.referencia,
    p_con_traspaso: data.con_traspaso,
    p_costo_traspaso: data.costo_traspaso,
    p_nota_traspaso: data.nota_traspaso,
    p_observaciones: data.observaciones_compra,
    p_idempotency_key: data.idempotency_key,
  });

  if (error || !compraId) {
    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo registrar la compra.",
    };
  }

  revalidatePath("/compras");
  revalidatePath("/inventario");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  redirect(`/compras/${compraId}`);
}

export async function addInversionAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return {
      status: "error",
      message: "Solo el administrador registra inversiones.",
    };
  }

  const parsed = inversionSchema.safeParse({
    compra_id: formData.get("compra_id"),
    tipo: formData.get("tipo"),
    descripcion: formData.get("descripcion"),
    monto: formData.get("monto"),
    fecha_efectiva: formData.get("fecha_efectiva"),
    metodo_pago: formData.get("metodo_pago"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la inversión.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_agregar_inversion", {
    p_compra_id: parsed.data.compra_id,
    p_tipo: parsed.data.tipo,
    p_descripcion: parsed.data.descripcion,
    p_monto: parsed.data.monto,
    p_fecha_efectiva: parsed.data.fecha_efectiva,
    p_metodo_pago: parsed.data.metodo_pago,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath(`/compras/${parsed.data.compra_id}`);
  revalidatePath("/compras");
  revalidatePath("/inventario");
  revalidatePath("/caja");
  revalidatePath("/auditoria");

  return { status: "success", message: "Inversión registrada." };
}

export async function verificarPagoCompraAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador verifica pagos." };
  }

  const parsed = verificarPagoCompraSchema.safeParse({
    compra_id: formData.get("compra_id"),
    estado: formData.get("estado"),
    nota: formData.get("nota"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la verificación.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_verificar_pago_compra", {
    p_compra_id: parsed.data.compra_id,
    p_estado: parsed.data.estado,
    p_nota: parsed.data.nota,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/compras");
  revalidatePath("/caja");
  revalidatePath("/auditoria");

  return { status: "success", message: "Pago verificado." };
}

export async function anularCompraAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador anula compras." };
  }

  const parsed = anularCompraSchema.safeParse({
    compra_id: formData.get("compra_id"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Indica el motivo de anulación.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_anular_compra", {
    p_compra_id: parsed.data.compra_id,
    p_motivo: parsed.data.motivo,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath(`/compras/${parsed.data.compra_id}`);
  revalidatePath("/compras");
  revalidatePath("/inventario");
  revalidatePath("/caja");
  revalidatePath("/auditoria");

  return { status: "success", message: "Compra anulada." };
}
