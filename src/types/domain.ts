/** Roles del sistema (D-009). El superadministrador es global. */
export const ROLES = [
  "superadmin",
  "administrador",
  "colaborador",
  "auditor",
] as const;

export type Rol = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Rol, string> = {
  superadmin: "Superadministrador",
  administrador: "Administrador",
  colaborador: "Colaborador",
  auditor: "Auditor",
};

export function isRol(value: unknown): value is Rol {
  return typeof value === "string" && ROLES.includes(value as Rol);
}

/**
 * Datos de autorización derivados del JWT. El rol y el local viven en
 * app_metadata (nunca en user_metadata, que el usuario puede editar).
 */
export type AppClaims = {
  userId: string;
  email: string | null;
  rol: Rol | null;
  localId: string | null;
  activo: boolean;
  aal: string | null;
};
