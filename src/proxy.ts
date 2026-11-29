import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Ejecutar en todas las rutas excepto assets estáticos, imágenes y
     * archivos con extensión. Los Server Actions se ejecutan sobre la ruta
     * que los invoca, por lo que quedan cubiertos por este matcher.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
