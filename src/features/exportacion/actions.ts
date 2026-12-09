"use server";

import { createHash } from "node:crypto";

import { zipSync, strToU8 } from "fflate";
import { revalidatePath } from "next/cache";

import { requireProfile, requireRole } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

import { construirCsv, nombreArchivoModulo } from "./csv";

const MODULOS = [
  "clientes",
  "inventario",
  "ventas",
  "compras",
  "empenos",
  "financiamientos",
  "ahorros",
  "caja",
  "gastos",
  "facturas",
  "contratos",
] as const;

type Modulo = (typeof MODULOS)[number];

export type ExportarModuloResult =
  | { ok: true; url: string; nombre: string; filas: number }
  | { ok: false; message: string };

function esModulo(value: string): value is Modulo {
  return (MODULOS as readonly string[]).includes(value);
}

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") {
    return "No tienes permiso para exportar.";
  }

  if (error.code === "22023") {
    return error.message?.replace(/^AUTH_\d+:\s*/, "") ?? "Revisa los datos.";
  }

  return "No se pudo generar la exportación. Intenta de nuevo.";
}

export async function exportarModuloAction(input: {
  modulo: string;
  desde?: string;
  hasta?: string;
  idempotency_key: string;
}): Promise<ExportarModuloResult> {
  const ctx = await requireRole(["administrador"]);

  if (!esModulo(input.modulo)) {
    return { ok: false, message: "Módulo inválido." };
  }

  const fechaValida = (valor?: string) =>
    !valor || /^\d{4}-\d{2}-\d{2}$/.test(valor);

  if (!fechaValida(input.desde) || !fechaValida(input.hasta)) {
    return { ok: false, message: "Rango de fechas inválido." };
  }

  if (input.desde && input.hasta && input.desde > input.hasta) {
    return { ok: false, message: "La fecha inicial no puede ser mayor." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_exportar_modulo", {
    p_modulo: input.modulo,
    p_desde: input.desde || undefined,
    p_hasta: input.hasta || undefined,
  });

  if (error) {
    return { ok: false, message: mensajeRpc(error) };
  }

  const raw = (data ?? {}) as Record<string, unknown>;
  const columnas = Array.isArray(raw.columnas)
    ? raw.columnas.filter((item): item is string => typeof item === "string")
    : [];
  const filas = Array.isArray(raw.filas)
    ? raw.filas.filter(
        (item): item is Record<string, unknown> =>
          Boolean(item) && typeof item === "object" && !Array.isArray(item),
      )
    : [];

  if (columnas.length === 0) {
    return { ok: false, message: "El módulo no devolvió columnas." };
  }

  const generadoEn = new Date().toISOString();
  const csv = construirCsv({
    columnas,
    filas,
    metadatos: [
      `Local: ${ctx.profile.local_id}`,
      `Módulo: ${input.modulo}`,
      `Período: ${input.desde ?? "inicio"} a ${input.hasta ?? "hoy"}`,
      `Generado: ${generadoEn}`,
      `Usuario: ${ctx.profile.email ?? ctx.profile.id}`,
      `Filas: ${filas.length}`,
    ],
  });

  const hash = createHash("sha256")
    .update(Buffer.from(csv, "utf8"))
    .digest("hex");
  const nombre = nombreArchivoModulo(
    input.modulo,
    input.desde ?? null,
    input.hasta ?? null,
    hash,
  );
  const ruta = `${ctx.profile.local_id}/${nombre}`;
  const admin = createAdminClient();

  const { error: uploadError } = await admin.storage
    .from("exportaciones")
    .upload(ruta, new Blob([csv], { type: "text/csv" }), {
      contentType: "text/csv",
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, message: "No se pudo guardar el archivo exportado." };
  }

  const { data: registro, error: registroError } = await supabase.rpc(
    "fn_registrar_exportacion",
    {
      p_modulo: input.modulo,
      p_formato: "csv",
      p_filtros: {
        desde: input.desde ?? null,
        hasta: input.hasta ?? null,
      },
      p_nombre: nombre,
      p_storage_path: ruta,
      p_tamano: Buffer.byteLength(csv, "utf8"),
      p_hash_sha256: hash,
      p_estado: "generado",
      p_error: undefined,
      p_idempotency_key: input.idempotency_key,
    },
  );

  if (registroError || !registro) {
    await admin.storage.from("exportaciones").remove([ruta]);
    return {
      ok: false,
      message: registroError ? mensajeRpc(registroError) : "No se registró.",
    };
  }

  const registroRaw = registro as Record<string, unknown>;
  const id = String(registroRaw.id ?? "");
  const storagePath = String(registroRaw.storage_path ?? ruta);

  await supabase.rpc("fn_notificar_proceso", {
    p_tipo: "exportacion",
    p_titulo: "Exportación generada",
    p_mensaje: `Se exportó ${input.modulo} con ${filas.length} fila(s).`,
    p_clave: `exportacion:${id}`,
    p_entidad_tipo: "exportacion",
    p_entidad_id: id,
  });

  const { data: firmado } = await admin.storage
    .from("exportaciones")
    .createSignedUrl(storagePath, 300);

  if (!firmado?.signedUrl) {
    return { ok: false, message: "No se pudo firmar el enlace de descarga." };
  }

  revalidatePath("/importar-exportar");

  return {
    ok: true,
    url: firmado.signedUrl,
    nombre,
    filas: filas.length,
  };
}

export async function descargarExportacionAction(
  exportacionId: string,
): Promise<{ ok: true; url: string } | { ok: false; message: string }> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "superadmin") {
    return { ok: false, message: "No tienes permiso para descargar." };
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("exportaciones")
    .select("id, storage_path")
    .eq("id", exportacionId)
    .maybeSingle();

  if (!data?.storage_path) {
    return { ok: false, message: "La exportación no tiene archivo." };
  }

  const admin = createAdminClient();
  const { data: firmado } = await admin.storage
    .from("exportaciones")
    .createSignedUrl(data.storage_path, 300);

  if (!firmado?.signedUrl) {
    return { ok: false, message: "No se pudo firmar el enlace." };
  }

  return { ok: true, url: firmado.signedUrl };
}

// ---------------------------------------------------------------------------
// Exportación total (superadministrador)
// ---------------------------------------------------------------------------

const TABLAS: { tabla: string; local: string | null }[] = [
  { tabla: "locales", local: "id" },
  { tabla: "perfiles", local: "local_id" },
  { tabla: "clientes", local: "local_id" },
  { tabla: "cliente_contactos", local: "local_id" },
  { tabla: "cliente_notas", local: "local_id" },
  { tabla: "cliente_autorizaciones", local: "local_id" },
  { tabla: "categorias_articulo", local: "local_id" },
  { tabla: "articulos", local: "local_id" },
  { tabla: "vehiculos", local: "local_id" },
  { tabla: "movimientos_inventario", local: "local_id" },
  { tabla: "precio_historial", local: "local_id" },
  { tabla: "compras", local: "local_id" },
  { tabla: "compra_inversiones", local: "local_id" },
  { tabla: "ventas", local: "local_id" },
  { tabla: "venta_pagos", local: "local_id" },
  { tabla: "devoluciones_venta", local: "local_id" },
  { tabla: "entregas", local: "local_id" },
  { tabla: "empenos", local: "local_id" },
  { tabla: "empeno_pagos", local: "local_id" },
  { tabla: "empeno_eventos", local: "local_id" },
  { tabla: "financiamientos", local: "local_id" },
  { tabla: "financiamiento_pagos", local: "local_id" },
  { tabla: "financiamiento_cuotas", local: "local_id" },
  { tabla: "financiamiento_eventos", local: "local_id" },
  { tabla: "planes_ahorro", local: "local_id" },
  { tabla: "ahorro_movimientos", local: "local_id" },
  { tabla: "ahorro_aplicaciones", local: "local_id" },
  { tabla: "caja_sesiones", local: "local_id" },
  { tabla: "caja_movimientos", local: "local_id" },
  { tabla: "gastos", local: "local_id" },
  { tabla: "nomina_pagos", local: "local_id" },
  { tabla: "facturas", local: "local_id" },
  { tabla: "factura_items", local: "local_id" },
  { tabla: "contratos_generados", local: "local_id" },
  { tabla: "documentos", local: "local_id" },
  { tabla: "reservas", local: "local_id" },
  { tabla: "saldos_favor", local: "local_id" },
  { tabla: "alertas", local: "local_id" },
  { tabla: "recordatorios", local: "local_id" },
  { tabla: "notificaciones", local: "local_id" },
  { tabla: "exportaciones", local: "local_id" },
  { tabla: "importaciones", local: "local_id" },
  { tabla: "auditoria", local: "local_id" },
];

const MAX_DOCUMENTOS_BYTES = 50 * 1024 * 1024;
const MAX_FILAS_TABLA = 50000;

export async function exportarTotalAction(input: {
  alcance: "global" | "local";
  local_id?: string;
  confirmacion: string;
}): Promise<
  | {
      ok: true;
      url: string;
      nombre: string;
      tablas: number;
      documentos: number;
      bytes: number;
    }
  | { ok: false; message: string }
> {
  const ctx = await requireRole(["superadmin"]);

  if (ctx.claims.aal !== "aal2") {
    return { ok: false, message: "La exportación total exige MFA (aal2)." };
  }

  if (input.confirmacion.trim().toUpperCase() !== "EXPORTAR TODO") {
    return {
      ok: false,
      message: "Escribe “EXPORTAR TODO” para confirmar la exportación.",
    };
  }

  if (!ctx.profile.activo) {
    return { ok: false, message: "Tu cuenta está inactiva." };
  }

  const alcance = input.alcance === "local" ? "local" : "global";

  if (alcance === "local" && !input.local_id) {
    return { ok: false, message: "Selecciona el local a exportar." };
  }

  const supabase = await createClient();
  const admin = createAdminClient();
  const archivos: Record<string, Uint8Array> = {};
  const manifiesto: {
    generado_en: string;
    alcance: string;
    local_id: string | null;
    solicitado_por: string;
    tablas: { tabla: string; filas: number; sha256: string }[];
    documentos: {
      id: string;
      nombre: string;
      bytes: number;
      sha256: string | null;
      faltante: boolean;
    }[];
    notas: string[];
  } = {
    generado_en: new Date().toISOString(),
    alcance,
    local_id: alcance === "local" ? (input.local_id ?? null) : null,
    solicitado_por: ctx.profile.email ?? ctx.profile.id,
    tablas: [],
    documentos: [],
    notas: [
      "Respaldo lógico manual. No reemplaza el backup de Supabase.",
      `Máximo ${MAX_FILAS_TABLA} filas por tabla en esta versión.`,
      "Los secretos, claves y configuración de infraestructura no se incluyen.",
    ],
  };

  const LOTE_TABLAS = 8;

  for (let inicio = 0; inicio < TABLAS.length; inicio += LOTE_TABLAS) {
    const lote = TABLAS.slice(inicio, inicio + LOTE_TABLAS);
    const resultados = await Promise.all(
      lote.map(async ({ tabla }) => ({
        tabla,
        ...(await supabase.rpc("fn_exportar_tabla", {
          p_tabla: tabla,
          p_local_id: alcance === "local" ? input.local_id : undefined,
        })),
      })),
    );

    for (const { tabla, data, error } of resultados) {
      if (error || !Array.isArray(data)) {
        manifiesto.notas.push(
          `Tabla ${tabla} omitida: ${error?.message ?? "sin datos"}`,
        );
        continue;
      }

      const filas = data as Record<string, unknown>[];
      const columnas = [...new Set(filas.flatMap((fila) => Object.keys(fila)))];
      const csv = construirCsv({ columnas, filas });
      const bytes = strToU8(csv);

      archivos[`data/${tabla}.csv`] = bytes;
      manifiesto.tablas.push({
        tabla,
        filas: filas.length,
        sha256: createHash("sha256").update(bytes).digest("hex"),
      });
    }
  }

  let documentosBytes = 0;

  const { data: documentosData } = await supabase.rpc("fn_exportar_tabla", {
    p_tabla: "documentos",
    p_local_id: alcance === "local" ? input.local_id : undefined,
  });

  const documentos = Array.isArray(documentosData)
    ? (documentosData as Record<string, unknown>[]).slice(0, 2000)
    : [];

  const LOTE_DOCUMENTOS = 6;

  for (let inicio = 0; inicio < documentos.length; inicio += LOTE_DOCUMENTOS) {
    const lote = documentos.slice(inicio, inicio + LOTE_DOCUMENTOS);

    const resultados = await Promise.all(
      lote.map(async (documento) => {
        const idDocumento = String(documento.id ?? "");
        const nombreDocumento = String(documento.nombre ?? "documento");
        const storagePath = String(documento.storage_path ?? "");
        const entidadTipo = String(documento.entidad_tipo ?? "");

        const bucket =
          entidadTipo === "articulo"
            ? "operativo"
            : entidadTipo === "contrato"
              ? "contratos"
              : entidadTipo === "factura"
                ? "facturas"
                : "sensible";

        const { data: archivo, error } = await admin.storage
          .from(bucket)
          .download(storagePath);

        if (error || !archivo) {
          return {
            id: idDocumento,
            nombre: nombreDocumento,
            buffer: null,
          };
        }

        return {
          id: idDocumento,
          nombre: nombreDocumento,
          buffer: new Uint8Array(await archivo.arrayBuffer()),
        };
      }),
    );

    for (const resultado of resultados) {
      if (!resultado.buffer) {
        manifiesto.documentos.push({
          id: resultado.id,
          nombre: resultado.nombre,
          bytes: 0,
          sha256: null,
          faltante: true,
        });
        continue;
      }

      documentosBytes += resultado.buffer.length;

      if (documentosBytes > MAX_DOCUMENTOS_BYTES) {
        return {
          ok: false,
          message:
            "Los documentos superan 50 MB. Exporta por local o reduce el alcance.",
        };
      }

      const entrada = `documentos/${resultado.id}-${resultado.nombre.replace(/[^\w.-]+/g, "_")}`;
      archivos[entrada] = resultado.buffer;
      manifiesto.documentos.push({
        id: resultado.id,
        nombre: resultado.nombre,
        bytes: resultado.buffer.length,
        sha256: createHash("sha256").update(resultado.buffer).digest("hex"),
        faltante: false,
      });
    }
  }

  const manifiestoJson = JSON.stringify(manifiesto, null, 2);
  const readme = [
    "Respaldo lógico — Compraventa Sistema",
    `Generado: ${manifiesto.generado_en}`,
    `Alcance: ${alcance}${manifiesto.local_id ? ` (local ${manifiesto.local_id})` : ""}`,
    "",
    "Contenido:",
    "- data/*.csv: una tabla por archivo.",
    "- documentos/*: archivos del storage incluyendo su nombre original.",
    "- manifiesto.json: filas, hashes SHA-256 y documentos faltantes.",
    "",
    "Restauración:",
    "1. Restaura primero locales, perfiles y catálogos.",
    "2. Continúa con clientes, artículos y luego operaciones.",
    "3. Verifica los hashes del manifiesto antes de cargar.",
    "4. No restaures sobre producción sin respaldo previo y ventana.",
    "",
    "Este ZIP no reemplaza el backup de Supabase.",
  ].join("\n");

  archivos["manifiesto.json"] = strToU8(manifiestoJson);
  archivos["README.txt"] = strToU8(readme);

  const zip = zipSync(archivos, { level: 6 });
  const hash = createHash("sha256").update(zip).digest("hex");
  const nombre = `respaldo-${alcance}-${new Date().toISOString().slice(0, 10)}-${hash.slice(0, 8)}.zip`;
  const ruta = `total/${nombre}`;

  const { error: uploadError } = await admin.storage
    .from("exportaciones")
    .upload(ruta, new Blob([zip], { type: "application/zip" }), {
      contentType: "application/zip",
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, message: "No se pudo guardar el ZIP." };
  }

  const { data: registro, error: registroError } = await supabase.rpc(
    "fn_registrar_exportacion_total",
    {
      p_alcance: alcance,
      p_local_id:
        alcance === "local" ? (input.local_id ?? undefined) : undefined,
      p_nombre: nombre,
      p_storage_path: ruta,
      p_tamano: zip.length,
      p_hash_sha256: hash,
      p_resumen: {
        alcance,
        local_id: manifiesto.local_id,
        tablas: manifiesto.tablas.length,
        documentos: manifiesto.documentos.length,
        bytes: zip.length,
        hash,
      },
    },
  );

  if (registroError || !registro) {
    console.error("[exportarTotal] no se registró", registroError);
    await admin.storage.from("exportaciones").remove([ruta]);
    return { ok: false, message: "No se registró la exportación total." };
  }

  const { data: firmado } = await admin.storage
    .from("exportaciones")
    .createSignedUrl(ruta, 300);

  if (!firmado?.signedUrl) {
    return { ok: false, message: "No se pudo firmar el enlace del ZIP." };
  }

  revalidatePath("/importar-exportar");

  return {
    ok: true,
    url: firmado.signedUrl,
    nombre,
    tablas: manifiesto.tablas.length,
    documentos: manifiesto.documentos.length,
    bytes: zip.length,
  };
}
