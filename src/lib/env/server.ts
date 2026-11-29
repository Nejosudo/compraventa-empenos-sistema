import "server-only";

/**
 * Variables exclusivas del servidor. Nunca importar este archivo desde un
 * componente cliente.
 */
export function getSecretKey(): string {
  const key =
    process.env.SUPABASE_SECRET_KEY ??
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    "";

  if (!key) {
    throw new Error(
      "Falta SUPABASE_SECRET_KEY (o SUPABASE_SERVICE_ROLE_KEY) en el entorno del servidor. Nunca la expongas con prefijo NEXT_PUBLIC_.",
    );
  }

  return key;
}

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.SITE_URL ??
    "http://localhost:3000"
  ).replace(/\/$/, "");
}
