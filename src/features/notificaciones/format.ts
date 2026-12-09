import { formatDateTime } from "@/lib/dates";

export type Notificacion = {
  id: string;
  tipo: string;
  severidad: string;
  titulo: string;
  mensaje: string;
  entidad_tipo: string | null;
  entidad_id: string | null;
  leida: boolean;
  archivada: boolean;
  created_at: string;
  leida_en: string | null;
  archivada_en: string | null;
};

export type NotificacionesResumen = {
  no_leidas: number;
  archivadas: number;
  total: number;
};

export type PreferenciaNotificacion = {
  tipo: string;
  activo: boolean;
};

export const TIPOS_NOTIFICACION = [
  "inconsistencia",
  "recordatorio_empeno",
  "recordatorio_cuota",
  "recordatorio_traspaso",
  "importacion",
  "exportacion",
  "sistema",
] as const;

export const ETIQUETAS_TIPO: Record<string, string> = {
  inconsistencia: "Inconsistencias",
  recordatorio_empeno: "Vencimiento de empeños",
  recordatorio_cuota: "Vencimiento de cuotas",
  recordatorio_traspaso: "Traspasos pendientes",
  importacion: "Importaciones",
  exportacion: "Exportaciones",
  sistema: "Avisos del sistema",
};

export function etiquetaTipo(tipo: string): string {
  return ETIQUETAS_TIPO[tipo] ?? tipo.replaceAll("_", " ");
}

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

const RUTAS_POR_TIPO: Record<string, string> = {
  cliente: "/clientes",
  articulo: "/inventario",
  venta: "/ventas",
  compra: "/compras",
  empeno: "/empenos",
  financiamiento: "/financiamientos",
  ahorro: "/ahorros",
  factura: "/facturas",
  contrato: "/contratos",
  caja_sesion: "/caja",
  cuota_financiamiento: "/financiamientos",
};

/** Enlace a la ficha de la entidad de la notificación, si aplica. */
export function enlaceNotificacion(
  entidadTipo: string | null,
  entidadId: string | null,
): string | null {
  if (!entidadTipo) {
    return null;
  }

  if (entidadTipo === "alerta" || entidadTipo === "inconsistencia") {
    return "/trazabilidad?estado=abierta";
  }

  if (entidadTipo === "cuota_financiamiento") {
    return "/financiamientos";
  }

  const base = RUTAS_POR_TIPO[entidadTipo];

  if (!base || !entidadId) {
    return null;
  }

  return `${base}/${entidadId}`;
}

export function formatearFechaNotificacion(notificacion: Notificacion): string {
  return formatDateTime(notificacion.created_at);
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function parseNotificaciones(data: unknown): Notificacion[] {
  const items = Array.isArray(asRecord(data).items)
    ? (asRecord(data).items as unknown[])
    : [];

  return items.flatMap((item) => {
    const raw = asRecord(item);

    if (typeof raw.id !== "string" || typeof raw.titulo !== "string") {
      return [];
    }

    return [
      {
        id: raw.id,
        tipo: String(raw.tipo ?? "sistema"),
        severidad: String(raw.severidad ?? "media"),
        titulo: raw.titulo,
        mensaje: String(raw.mensaje ?? ""),
        entidad_tipo:
          typeof raw.entidad_tipo === "string" ? raw.entidad_tipo : null,
        entidad_id: typeof raw.entidad_id === "string" ? raw.entidad_id : null,
        leida: raw.leida === true,
        archivada: raw.archivada === true,
        created_at: String(raw.created_at ?? ""),
        leida_en: typeof raw.leida_en === "string" ? raw.leida_en : null,
        archivada_en:
          typeof raw.archivada_en === "string" ? raw.archivada_en : null,
      },
    ];
  });
}

export function parseResumen(data: unknown): NotificacionesResumen {
  const raw = asRecord(data);

  return {
    no_leidas: Number(raw.no_leidas ?? 0),
    archivadas: Number(raw.archivadas ?? 0),
    total: Number(raw.total ?? 0),
  };
}

export function parsePreferencias(data: unknown): PreferenciaNotificacion[] {
  const items = Array.isArray(asRecord(data).items)
    ? (asRecord(data).items as unknown[])
    : [];

  return items.flatMap((item) => {
    const raw = asRecord(item);

    if (typeof raw.tipo !== "string") {
      return [];
    }

    return [{ tipo: raw.tipo, activo: raw.activo !== false }];
  });
}
