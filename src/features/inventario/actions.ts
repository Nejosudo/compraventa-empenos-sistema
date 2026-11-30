"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/guards";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import {
  ajusteSchema,
  articuloSchema,
  categoriaSchema,
  checklistSchema,
  conteoSchema,
  editarArticuloSchema,
  editarCategoriaSchema,
  editarVehiculoSchema,
  precioSchema,
  resolucionSchema,
} from "./schemas";

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") return "No tienes permiso para esta acción.";
  if (error.code === "23505") return "Ya existe un registro con esos datos.";
  if (error.code === "22023" || error.code === "23514") {
    return error.message?.replace(/^AUTH_\d+:\s*/, "") ?? "Datos inválidos.";
  }
  return "No se pudo completar la operación. Intenta de nuevo.";
}

async function requireInventarioAccess() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    redirect("/dashboard");
  }

  return ctx;
}

export async function createCategoriaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador crea categorías." };
  }

  const parsed = categoriaSchema.safeParse({
    nombre: formData.get("nombre"),
    padre_id: formData.get("padre_id"),
    tipo_control: formData.get("tipo_control"),
    requiere_serial: formData.get("requiere_serial"),
    requiere_placa: formData.get("requiere_placa"),
    requiere_traspaso: formData.get("requiere_traspaso"),
    requiere_soat: formData.get("requiere_soat"),
    requiere_tecnomecanica: formData.get("requiere_tecnomecanica"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Revisa la categoría.", fields: fieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_crear_categoria", {
    p_nombre: parsed.data.nombre,
    p_padre_id: parsed.data.padre_id,
    p_tipo_control: parsed.data.tipo_control,
    p_requiere_serial: parsed.data.requiere_serial,
    p_requiere_placa: parsed.data.requiere_placa,
    p_requiere_traspaso: parsed.data.requiere_traspaso,
    p_requiere_soat: parsed.data.requiere_soat,
    p_requiere_tecnomecanica: parsed.data.requiere_tecnomecanica,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath("/inventario/categorias");
  revalidatePath("/inventario/nuevo");
  revalidatePath("/auditoria");
  return { status: "success", message: "Categoría creada." };
}

export async function updateCategoriaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return {
      status: "error",
      message: "Solo el administrador edita categorías.",
    };
  }

  const parsed = editarCategoriaSchema.safeParse({
    categoria_id: formData.get("categoria_id"),
    nombre: formData.get("nombre"),
    activo: formData.get("activo"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la categoría.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_actualizar_categoria", {
    p_categoria_id: parsed.data.categoria_id,
    p_nombre: parsed.data.nombre,
    p_activo: parsed.data.activo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath("/inventario/categorias");
  revalidatePath("/inventario");
  revalidatePath("/inventario/nuevo");
  revalidatePath("/auditoria");
  return { status: "success", message: "Categoría actualizada." };
}

export async function createArticuloAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireInventarioAccess();
  const parsed = articuloSchema.safeParse({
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
    return { status: "error", message: "Revisa el artículo.", fields: fieldErrors(parsed.error) };
  }

  const tieneVehiculo =
    Boolean(parsed.data.vehiculo_tipo) ||
    Boolean(parsed.data.vehiculo_motor) ||
    Boolean(parsed.data.vehiculo_chasis) ||
    Boolean(parsed.data.vehiculo_soat) ||
    Boolean(parsed.data.vehiculo_tecnomecanica) ||
    Boolean(parsed.data.vehiculo_propietario) ||
    Boolean(parsed.data.placa);

  const supabase = await createClient();
  const { data: articuloId, error } = await supabase.rpc("fn_crear_articulo", {
    p_categoria_id: parsed.data.categoria_id,
    p_descripcion: parsed.data.descripcion,
    p_marca: parsed.data.marca,
    p_modelo: parsed.data.modelo,
    p_linea: parsed.data.linea,
    p_anio: parsed.data.anio,
    p_color: parsed.data.color,
    p_serial: parsed.data.serial,
    p_placa: parsed.data.placa,
    p_condicion: parsed.data.condicion,
    p_ubicacion: parsed.data.ubicacion,
    p_valor_avaluo: parsed.data.valor_avaluo,
    p_precio_venta: parsed.data.precio_venta,
    p_fecha_ingreso: parsed.data.fecha_ingreso,
    p_observaciones: parsed.data.observaciones,
    p_vehiculo: tieneVehiculo
      ? {
          tipo: parsed.data.vehiculo_tipo ?? "carro",
          placa: parsed.data.placa,
          motor: parsed.data.vehiculo_motor,
          chasis: parsed.data.vehiculo_chasis,
          cilindraje: parsed.data.vehiculo_cilindraje,
          soat_vencimiento: parsed.data.vehiculo_soat,
          tecnomecanica_vencimiento: parsed.data.vehiculo_tecnomecanica,
          propietario_registral: parsed.data.vehiculo_propietario,
          documento_propietario: parsed.data.vehiculo_documento,
          prenda: parsed.data.vehiculo_prenda,
          limitaciones: parsed.data.vehiculo_limitaciones,
        }
      : null,
  });

  if (error || !articuloId) {
    return { status: "error", message: error ? mensajeRpc(error) : "No se pudo crear el artículo." };
  }

  revalidatePath("/inventario");
  revalidatePath("/auditoria");
  redirect(`/inventario/${articuloId}`);
}

export async function updateArticuloAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireInventarioAccess();
  const parsed = editarArticuloSchema.safeParse({
    articulo_id: formData.get("articulo_id"),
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
    valor_avaluo: formData.get("valor_avaluo"),
    observaciones: formData.get("observaciones"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos del artículo.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_actualizar_articulo", {
    p_articulo_id: parsed.data.articulo_id,
    p_descripcion: parsed.data.descripcion,
    p_marca: parsed.data.marca,
    p_modelo: parsed.data.modelo,
    p_linea: parsed.data.linea,
    p_anio: parsed.data.anio,
    p_color: parsed.data.color,
    p_serial: parsed.data.serial,
    p_placa: parsed.data.placa,
    p_condicion: parsed.data.condicion,
    p_ubicacion: parsed.data.ubicacion,
    p_valor_avaluo:
      ctx.app.rol === "administrador" ? parsed.data.valor_avaluo : undefined,
    p_observaciones: parsed.data.observaciones,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/inventario");
  revalidatePath(`/inventario/${parsed.data.articulo_id}`);
  revalidatePath("/auditoria");

  return { status: "success", message: "Artículo actualizado." };
}

export async function updateVehiculoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireInventarioAccess();
  const parsed = editarVehiculoSchema.safeParse({
    articulo_id: formData.get("articulo_id"),
    vehiculo_tipo: formData.get("vehiculo_tipo") || "carro",
    placa: formData.get("placa"),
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
      message: "Revisa los datos del vehículo.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_actualizar_vehiculo", {
    p_articulo_id: parsed.data.articulo_id,
    p_tipo: parsed.data.vehiculo_tipo,
    p_placa: parsed.data.placa,
    p_motor: parsed.data.vehiculo_motor,
    p_chasis: parsed.data.vehiculo_chasis,
    p_cilindraje: parsed.data.vehiculo_cilindraje,
    p_soat_vencimiento: parsed.data.vehiculo_soat,
    p_tecnomecanica_vencimiento: parsed.data.vehiculo_tecnomecanica,
    p_prenda: parsed.data.vehiculo_prenda,
    p_limitaciones: parsed.data.vehiculo_limitaciones,
    p_propietario_registral: parsed.data.vehiculo_propietario,
    p_documento_propietario: parsed.data.vehiculo_documento,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/inventario");
  revalidatePath(`/inventario/${parsed.data.articulo_id}`);
  revalidatePath("/auditoria");

  return { status: "success", message: "Vehículo actualizado." };
}

export async function updatePrecioAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador cambia precios." };
  }

  const parsed = precioSchema.safeParse({
    articulo_id: formData.get("articulo_id"),
    precio: formData.get("precio"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Precio inválido.", fields: fieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_actualizar_precio", {
    p_articulo_id: parsed.data.articulo_id,
    p_precio: parsed.data.precio,
    p_motivo: parsed.data.motivo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/inventario/${parsed.data.articulo_id}`);
  revalidatePath("/auditoria");
  return { status: "success", message: "Precio actualizado." };
}

export async function ajustarInventarioAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador ajusta inventario." };
  }

  const parsed = ajusteSchema.safeParse({
    articulo_id: formData.get("articulo_id"),
    tipo: formData.get("tipo"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Revisa el ajuste.", fields: fieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_ajustar_inventario", {
    p_articulo_id: parsed.data.articulo_id,
    p_tipo: parsed.data.tipo,
    p_motivo: parsed.data.motivo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/inventario/${parsed.data.articulo_id}`);
  revalidatePath("/auditoria");
  return { status: "success", message: "Ajuste registrado." };
}

export async function abrirChecklistAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador abre checklists." };
  }

  const parsed = checklistSchema.safeParse({
    nombre: formData.get("nombre"),
    alcance_tipo: formData.get("alcance_tipo"),
    categoria_id: formData.get("categoria_id"),
    ubicacion: formData.get("ubicacion"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Revisa el checklist.", fields: fieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const { data: id, error } = await supabase.rpc("fn_abrir_checklist", {
    p_nombre: parsed.data.nombre,
    p_alcance: {
      tipo: parsed.data.alcance_tipo,
      categoria_id: parsed.data.categoria_id,
      ubicacion: parsed.data.ubicacion,
    },
  });

  if (error || !id) {
    return { status: "error", message: error ? mensajeRpc(error) : "No se pudo abrir el checklist." };
  }

  revalidatePath("/inventario/checklist");
  redirect(`/inventario/checklist/${id}`);
}

export async function contarItemAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireInventarioAccess();
  const parsed = conteoSchema.safeParse({
    checklist_id: formData.get("checklist_id"),
    articulo_id: formData.get("articulo_id"),
    estado: formData.get("estado"),
    observacion: formData.get("observacion"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Revisa el conteo.", fields: fieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_contar_item", {
    p_checklist_id: parsed.data.checklist_id,
    p_articulo_id: parsed.data.articulo_id,
    p_estado: parsed.data.estado,
    p_observacion: parsed.data.observacion,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/inventario/checklist/${parsed.data.checklist_id}`);
  return { status: "success", message: "Conteo guardado." };
}

export async function cerrarChecklistAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador cierra checklists." };
  }

  const checklistId = formData.get("checklist_id");

  if (typeof checklistId !== "string") {
    return { status: "error", message: "Checklist inválido." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_cerrar_checklist", {
    p_checklist_id: checklistId,
    p_observaciones: (formData.get("observaciones") as string) || undefined,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/inventario/checklist/${checklistId}`);
  revalidatePath("/auditoria");
  return { status: "success", message: "Checklist cerrado." };
}

export async function resolverDiferenciaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador resuelve diferencias." };
  }

  const parsed = resolucionSchema.safeParse({
    item_id: formData.get("item_id"),
    accion: formData.get("accion"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Revisa la resolución.", fields: fieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_resolver_diferencia", {
    p_item_id: parsed.data.item_id,
    p_accion: parsed.data.accion,
    p_motivo: parsed.data.motivo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath("/inventario/checklist");
  revalidatePath(`/inventario/checklist/${formData.get("checklist_id")}`);
  revalidatePath("/auditoria");
  return { status: "success", message: "Diferencia resuelta." };
}
