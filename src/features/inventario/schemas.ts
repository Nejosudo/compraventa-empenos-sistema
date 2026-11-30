import { z } from "zod";
import { uuidSchema } from "@/lib/validation";

const emptyToUndefined = (value: unknown) =>
  value === null ||
  value === undefined ||
  (typeof value === "string" && value.trim() === "")
    ? undefined
    : value;

const optionalText = (max: number) =>
  z.preprocess(
    emptyToUndefined,
    z.string().trim().max(max, `Máximo ${max} caracteres.`).optional(),
  );

export const categoriaSchema = z.object({
  nombre: z.string().trim().min(1, "Obligatorio.").max(120),
  padre_id: z.preprocess(emptyToUndefined, uuidSchema.optional()),
  tipo_control: z.enum(["general", "serializado", "vehiculo"]),
  requiere_serial: z.preprocess((v) => v === "true", z.boolean()),
  requiere_placa: z.preprocess((v) => v === "true", z.boolean()),
  requiere_traspaso: z.preprocess((v) => v === "true", z.boolean()),
  requiere_soat: z.preprocess((v) => v === "true", z.boolean()),
  requiere_tecnomecanica: z.preprocess((v) => v === "true", z.boolean()),
});

export const editarCategoriaSchema = z.object({
  categoria_id: uuidSchema,
  nombre: z.string().trim().min(1, "Obligatorio.").max(120),
  activo: z.preprocess((v) => v === "true", z.boolean()),
});

export const articuloSchema = z.object({
  categoria_id: uuidSchema,
  descripcion: z.string().trim().min(1, "Obligatorio.").max(300),
  marca: optionalText(120),
  modelo: optionalText(120),
  linea: optionalText(120),
  anio: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1900).max(2100).optional(),
  ),
  color: optionalText(80),
  serial: optionalText(120),
  placa: optionalText(10),
  condicion: z.enum(["nuevo", "usado", "reparado", "para_repuestos"]),
  ubicacion: optionalText(120),
  valor_avaluo: z.coerce.number().min(0).default(0),
  precio_venta: z.coerce.number().min(0).default(0),
  fecha_ingreso: z.preprocess(
    emptyToUndefined,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida.").optional(),
  ),
  observaciones: optionalText(500),
  vehiculo_tipo: optionalText(20),
  vehiculo_motor: optionalText(80),
  vehiculo_chasis: optionalText(80),
  vehiculo_cilindraje: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(0).optional(),
  ),
  vehiculo_soat: z.preprocess(
    emptyToUndefined,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  ),
  vehiculo_tecnomecanica: z.preprocess(
    emptyToUndefined,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  ),
  vehiculo_propietario: optionalText(120),
  vehiculo_documento: optionalText(40),
  vehiculo_prenda: z.preprocess((v) => v === "true", z.boolean()),
  vehiculo_limitaciones: optionalText(200),
});

export const editarArticuloSchema = z.object({
  articulo_id: uuidSchema,
  descripcion: z.string().trim().min(1, "Obligatorio.").max(300),
  marca: optionalText(120),
  modelo: optionalText(120),
  linea: optionalText(120),
  anio: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1900).max(2100).optional(),
  ),
  color: optionalText(80),
  serial: optionalText(120),
  placa: optionalText(10),
  condicion: z.enum(["nuevo", "usado", "reparado", "para_repuestos"]),
  ubicacion: optionalText(120),
  valor_avaluo: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).optional(),
  ),
  observaciones: optionalText(500),
});

export const editarVehiculoSchema = z.object({
  articulo_id: uuidSchema,
  vehiculo_tipo: z.enum(["carro", "moto", "otro"]),
  placa: z.string().trim().min(5, "Obligatorio.").max(10),
  vehiculo_motor: optionalText(80),
  vehiculo_chasis: optionalText(80),
  vehiculo_cilindraje: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(0).optional(),
  ),
  vehiculo_soat: z.preprocess(
    emptyToUndefined,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  ),
  vehiculo_tecnomecanica: z.preprocess(
    emptyToUndefined,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  ),
  vehiculo_propietario: optionalText(120),
  vehiculo_documento: optionalText(40),
  vehiculo_prenda: z.preprocess((v) => v === "true", z.boolean()),
  vehiculo_limitaciones: optionalText(200),
});

export const precioSchema = z.object({
  articulo_id: uuidSchema,
  precio: z.coerce.number().min(0),
  motivo: optionalText(200),
});export const ajusteSchema = z.object({
  articulo_id: uuidSchema,
  tipo: z.enum(["ajuste", "baja"]),
  motivo: z.string().trim().min(1, "El motivo es obligatorio.").max(500),
});

export const checklistSchema = z.object({
  nombre: z.string().trim().min(1, "Obligatorio.").max(120),
  alcance_tipo: z.enum(["todo", "categoria", "ubicacion"]),
  categoria_id: z.preprocess(emptyToUndefined, uuidSchema.optional()),
  ubicacion: optionalText(120),
});

export const conteoSchema = z.object({
  checklist_id: uuidSchema,
  articulo_id: uuidSchema,
  estado: z.enum([
    "ok",
    "faltante",
    "sobrante",
    "ubicacion_distinta",
    "danado",
  ]),
  observacion: optionalText(300),
});

export const resolucionSchema = z.object({
  item_id: uuidSchema,
  accion: z.enum(["ajuste", "reubicacion", "baja", "justificacion"]),
  motivo: z.string().trim().min(1, "El motivo es obligatorio.").max(500),
});
