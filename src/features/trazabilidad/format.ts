import { formatBusinessDate, formatDateTime } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

/** Evento crudo devuelto por `rpc_timeline`. */
export type TimelineEvento = {
  id: string;
  fecha: string;
  tabla: string;
  accion: string;
  registro_id: string | null;
  actor_email: string | null;
  actor_rol: string | null;
  motivo: string | null;
  fecha_efectiva: string | null;
  numero: string | null;
  monto: string | null;
  estado: string | null;
  descripcion: string | null;
  origen_tipo: string | null;
  origen_id: string | null;
  sensible: boolean;
};

export const ETIQUETAS_TABLA: Record<string, string> = {
  ventas: "Venta",
  venta_pagos: "Pago de venta",
  compras: "Compra",
  gastos: "Gasto",
  nomina_pagos: "Pago de nómina",
  facturas: "Factura",
  devoluciones_venta: "Devolución",
  entregas: "Entrega",
  reservas: "Reserva",
  saldos_favor: "Saldo a favor",
  contratos_generados: "Contrato",
  documentos: "Documento",
  movimientos_inventario: "Movimiento de inventario",
  empenos: "Empeño",
  empeno_pagos: "Pago de empeño",
  empeno_eventos: "Evento de empeño",
  empeno_prorrogas: "Prórroga de empeño",
  financiamientos: "Financiamiento",
  financiamiento_pagos: "Pago de financiamiento",
  financiamiento_cuotas: "Cuota de financiamiento",
  financiamiento_eventos: "Evento de financiamiento",
  planes_ahorro: "Plan de ahorro",
  ahorro_movimientos: "Movimiento de ahorro",
  ahorro_aplicaciones: "Aplicación de ahorro",
  caja_sesiones: "Sesión de caja",
  caja_movimientos: "Movimiento de caja",
  clientes: "Cliente",
  articulos: "Artículo",
  alertas: "Inconsistencia",
  perfiles: "Usuario",
  locales: "Local",
  parametros_local: "Parámetros",
  exportaciones: "Exportación",
  plantillas_contrato: "Plantilla",
  configuracion_documentos: "Configuración",
  auditoria: "Auditoría",
};

export const ETIQUETAS_ACCION: Record<string, string> = {
  insert: "Creación",
  update: "Actualización",
  delete: "Eliminación",
  anulacion: "Anulación",
  login: "Inicio de sesión",
  logout: "Cierre de sesión",
  download: "Descarga",
  export: "Exportación",
  import: "Importación",
  print: "Impresión",
  view: "Consulta",
  job: "Proceso automático",
};

export function etiquetaTabla(tabla: string): string {
  return ETIQUETAS_TABLA[tabla] ?? tabla.replaceAll("_", " ");
}

export function etiquetaAccion(accion: string): string {
  return ETIQUETAS_ACCION[accion] ?? accion.replaceAll("_", " ");
}

/** Título legible de un evento, sin depender de datos sensibles. */
export function describirEvento(evento: TimelineEvento): string {
  const tabla = etiquetaTabla(evento.tabla);
  const referencia = evento.numero ? ` ${evento.numero}` : "";

  return `${etiquetaAccion(evento.accion)} · ${tabla}${referencia}`;
}

export function formatearFechaEvento(evento: TimelineEvento): string {
  return formatDateTime(evento.fecha);
}

export function formatearFechaEfectiva(evento: TimelineEvento): string | null {
  return evento.fecha_efectiva
    ? formatBusinessDate(evento.fecha_efectiva)
    : null;
}

export function formatearMontoEvento(evento: TimelineEvento): string | null {
  if (evento.monto === null || evento.monto === "") {
    return null;
  }

  const valor = Number(evento.monto);

  return Number.isFinite(valor) ? formatCOP(valor) : null;
}

/** Variantes de color por acción para la lista de eventos. */
export function estiloAccion(accion: string): string {
  switch (accion) {
    case "insert":
      return "border-success-border bg-success-surface text-success";
    case "anulacion":
    case "delete":
      return "border-danger-border bg-danger-surface text-danger";
    case "update":
      return "border-warning-border bg-warning-surface text-warning";
    default:
      return "border-neutral-border bg-neutral-surface text-neutral";
  }
}

const RUTAS_POR_TABLA: Record<string, string> = {
  ventas: "/ventas",
  compras: "/compras",
  empenos: "/empenos",
  financiamientos: "/financiamientos",
  planes_ahorro: "/ahorros",
  clientes: "/clientes",
  articulos: "/inventario",
  facturas: "/facturas",
  contratos_generados: "/contratos",
  devoluciones_venta: "/devoluciones",
  reservas: "/reservas",
};

export const ETIQUETAS_ALERTA: Record<string, string> = {
  venta_sin_entrega: "Venta pagada sin entrega",
  articulo_vendido_disponible: "Artículo vendido aún disponible",
  entrega_sin_venta: "Entrega sin venta vigente",
  cuota_vencida: "Cuota vencida",
  pago_sin_caja: "Pago sin movimiento de caja",
  caja_saldo_negativo: "Caja con saldo negativo",
  contrato_sin_documento: "Contrato sin documento",
  empeno_vencido_sin_estado: "Empeño vencido sin estado",
  articulo_en_dos_operaciones: "Artículo en dos operaciones",
  serial_duplicado: "Serial duplicado",
  placa_duplicada: "Placa duplicada",
  traspaso_vencido: "Traspaso vencido",
  factura_sin_operacion: "Factura sin operación",
};

export function etiquetaAlerta(tipo: string): string {
  return ETIQUETAS_ALERTA[tipo] ?? tipo.replaceAll("_", " ");
}

/** Variantes de color por severidad para las alertas. */
export function estiloSeveridad(severidad: string): string {
  switch (severidad) {
    case "critica":
      return "border-danger-border bg-danger-surface text-danger";
    case "alta":
      return "border-warning-border bg-warning-surface text-warning";
    case "media":
      return "border-info-border bg-info-surface text-info";
    default:
      return "border-neutral-border bg-neutral-surface text-neutral";
  }
}

export function etiquetaEstadoAlerta(estado: string): string {
  switch (estado) {
    case "abierta":
      return "Abierta";
    case "revisada":
      return "Revisada";
    case "resuelta":
      return "Resuelta";
    case "descartada":
      return "Descartada";
    default:
      return estado;
  }
}

/** Enlace al detalle de la entidad del evento, si tiene ficha propia. */
export function enlaceEvento(evento: TimelineEvento): string | null {
  if (evento.tabla === "caja_sesiones" || evento.tabla === "caja_movimientos") {
    return "/caja";
  }

  const base = RUTAS_POR_TABLA[evento.tabla];

  if (!base || !evento.registro_id) {
    return null;
  }

  return `${base}/${evento.registro_id}`;
}

/** Tipos de evento disponibles en una timeline, para el filtro. */ export function tiposDeEvento(
  eventos: TimelineEvento[],
) {
  const vistos = new Map<string, string>();

  for (const evento of eventos) {
    if (!vistos.has(evento.tabla)) {
      vistos.set(evento.tabla, etiquetaTabla(evento.tabla));
    }
  }

  return [...vistos.entries()]
    .map(([valor, etiqueta]) => ({ valor, etiqueta }))
    .sort((a, b) => a.etiqueta.localeCompare(b.etiqueta, "es"));
}

/** Normaliza el JSON de `rpc_timeline` a eventos tipados. */
export function parseTimeline(data: unknown): TimelineEvento[] {
  if (!Array.isArray(data)) {
    return [];
  }

  return data.flatMap((item) => {
    if (!item || typeof item !== "object") {
      return [];
    }

    const raw = item as Record<string, unknown>;

    const id =
      typeof raw.id === "string" || typeof raw.id === "number"
        ? String(raw.id)
        : null;

    if (!id || typeof raw.fecha !== "string") {
      return [];
    }

    return [
      {
        id,
        fecha: raw.fecha,
        tabla: String(raw.tabla ?? ""),
        accion: String(raw.accion ?? ""),
        registro_id:
          typeof raw.registro_id === "string" ? raw.registro_id : null,
        actor_email:
          typeof raw.actor_email === "string" ? raw.actor_email : null,
        actor_rol: typeof raw.actor_rol === "string" ? raw.actor_rol : null,
        motivo: typeof raw.motivo === "string" ? raw.motivo : null,
        fecha_efectiva:
          typeof raw.fecha_efectiva === "string" ? raw.fecha_efectiva : null,
        numero: typeof raw.numero === "string" ? raw.numero : null,
        monto:
          typeof raw.monto === "string" || typeof raw.monto === "number"
            ? String(raw.monto)
            : null,
        estado: typeof raw.estado === "string" ? raw.estado : null,
        descripcion:
          typeof raw.descripcion === "string" ? raw.descripcion : null,
        origen_tipo:
          typeof raw.origen_tipo === "string" ? raw.origen_tipo : null,
        origen_id: typeof raw.origen_id === "string" ? raw.origen_id : null,
        sensible: raw.sensible === true,
      },
    ];
  });
}
