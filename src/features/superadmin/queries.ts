import "server-only";

import { requireSuperadmin } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

export type SuperadminLocal = {
  id: string;
  nombre: string;
  ciudad: string | null;
  estado: "activo" | "suspendido" | "archivado";
  usuarios_activos: number;
  ventas_mes: number;
  compras_mes: number;
  empenos_activos: number;
  financiamientos_activos: number;
  ahorros_activos: number;
  caja_abierta: boolean;
  ultimo_acceso: string | null;
};

export type DashboardSuperadminData = {
  locales_activos: number;
  locales_suspendidos: number;
  locales_archivados: number;
  usuarios_activos: number;
  ventas_mes_count: number;
  ventas_mes_total: number;
  compras_mes_count: number;
  compras_mes_total: number;
  empenos_activos: number;
  financiamientos_activos: number;
  ahorros_activos: number;
  auditoria_7d: number;
  storage_bytes: number;
  locales_sin_caja: number;
  locales: SuperadminLocal[];
};

export async function getDashboardSuperadmin(): Promise<{
  data: DashboardSuperadminData | null;
  error: string | null;
}> {
  await requireSuperadmin();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rpc_dashboard_superadmin");

  if (error || !data) {
    return { data: null, error: error?.message ?? "Sin datos" };
  }

  return { data: data as unknown as DashboardSuperadminData, error: null };
}
