import { NextResponse } from "next/server";

import { buildPlantillaCsv, PLANTILLAS } from "@/features/importacion/csv";
import { getCurrentProfile } from "@/lib/auth/profile";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const perfil = await getCurrentProfile();

  if (!perfil || !perfil.activo || perfil.rol !== "administrador") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const modulo = new URL(request.url).searchParams.get("modulo");

  if (modulo !== "clientes" && modulo !== "articulos") {
    return NextResponse.json({ error: "Módulo inválido" }, { status: 404 });
  }

  const plantilla = PLANTILLAS[modulo];
  const contenido = buildPlantillaCsv(modulo);

  return new NextResponse(contenido, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="plantilla-${plantilla.nombre}-v1.csv"`,
      "cache-control": "no-store",
    },
  });
}
