import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, requireSupabaseConfig } from "@/lib/env";
import type { Database } from "@/types/database";

const PUBLIC_PREFIXES = [
  "/login",
  "/recuperar",
  "/restablecer",
  "/auth",
  "/api/salud",
];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Renueva la sesión de Supabase en cada request y protege las rutas privadas.
 *
 * Regla: el proxy solo decide si hay sesión válida para navegar. La
 * autorización real (rol, local, permisos) se revalida en cada página, Server
 * Action y RPC. Nunca se confía en el contenido de la cookie.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  if (!isSupabaseConfigured()) {
    return supabaseResponse;
  }

  const { supabaseUrl, supabasePublishableKey } = requireSupabaseConfig();

  const supabase = createServerClient<Database>(
    supabaseUrl,
    supabasePublishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });

          Object.entries(headers ?? {}).forEach(([key, value]) => {
            supabaseResponse.headers.set(key, value);
          });
        },
      },
    },
  );

  // No ejecutar lógica entre createServerClient y getClaims(): un refresh
  // duplicado puede revocar la sesión del usuario.
  let isAuthenticated = false;

  try {
    const { data, error } = await supabase.auth.getClaims();
    isAuthenticated = !error && Boolean(data?.claims);
  } catch {
    // Si Auth no responde, se deja pasar y cada página vuelve a validar.
    return supabaseResponse;
  }

  const { pathname, search } = request.nextUrl;

  if (!isAuthenticated && !isPublicPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    return withSessionCookies(NextResponse.redirect(url), supabaseResponse);
  }

  if (isAuthenticated && pathname === "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return withSessionCookies(NextResponse.redirect(url), supabaseResponse);
  }

  return supabaseResponse;
}

/**
 * Copia cookies y headers de caché a una respuesta nueva. Sin esto el navegador
 * y el servidor quedan desincronizados y la sesión se termina sola.
 */
function withSessionCookies(
  response: NextResponse,
  sessionResponse: NextResponse,
): NextResponse {
  response.cookies.getAll().forEach((cookie) => {
    response.cookies.set(cookie);
  });

  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = sessionResponse.headers.get(header);
    if (value) {
      response.headers.set(header, value);
    }
  }

  return response;
}
