import "server-only";

import type { JwtPayload } from "@supabase/supabase-js";
import { notFound, redirect } from "next/navigation";
import { getSessionClaims, toAppClaims } from "@/lib/auth";
import { getCurrentProfile, type Perfil } from "@/lib/auth/profile";
import type { AppClaims, Rol } from "@/types/domain";

export type AuthContext = {
  claims: JwtPayload;
  app: AppClaims;
  profile: Perfil;
};

/** Exige sesión y perfil activo. Si no hay perfil, vuelve al login. */
export async function requireProfile(): Promise<AuthContext> {
  const claims = await getSessionClaims();

  if (!claims) {
    redirect("/login");
  }

  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/login?error=sin-perfil");
  }

  if (!profile.activo) {
    redirect("/login?error=cuenta-inactiva");
  }

  return { claims, app: toAppClaims(claims), profile };
}

/** Exige uno de los roles indicados; si no, 404 (no revela la ruta). */
export async function requireRole(roles: Rol[]): Promise<AuthContext> {
  const context = await requireProfile();

  if (!context.app.rol || !roles.includes(context.app.rol)) {
    notFound();
  }

  return context;
}

export async function requireSuperadmin(): Promise<AuthContext> {
  return requireRole(["superadmin"]);
}

export async function requireAdminLocal(): Promise<AuthContext> {
  return requireRole(["administrador"]);
}

export async function requireAdminOrSuperadmin(): Promise<AuthContext> {
  return requireRole(["administrador", "superadmin"]);
}

export async function requireAuditAccess(): Promise<AuthContext> {
  return requireRole(["administrador", "superadmin", "auditor"]);
}

export async function requireInventarioAccess(): Promise<AuthContext> {
  return requireRole(["administrador", "colaborador"]);
}
