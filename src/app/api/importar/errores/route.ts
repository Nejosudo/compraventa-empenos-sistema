import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/profile";

export const dynamic = "force-dynamic";

function escapar(valor: string): string {
  return /[",\n\r]/.test(valor) ? `"${valor.replaceAll('"', '""')}"` : valor;
}

export async function GET(request: Request) {
  const perfil = await getCurrentProfile();

  if (!perfil || !perfil.activo || perfil.rol !== "administrador") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const id = new URL(request.url).searchParams.get("id");

  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json(
      { error: "Importación inválida" },
      { status: 404 },
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("importacion_filas")
    .select("numero_fila, estado, errores, datos")
    .eq("importacion_id", id)
    .order("numero_fila")
    .limit(5000);

  if (error || !data) {
    return NextResponse.json(
      { error: "No se pudo generar el reporte" },
      { status: 500 },
    );
  }

  const lineas = [
    "fila,estado,errores,datos",
    ...data.map((fila) => {
      const errores = Array.isArray(fila.errores)
        ? fila.errores.join(" | ")
        : JSON.stringify(fila.errores);
      const datos = JSON.stringify(fila.datos ?? {});

      return [
        fila.numero_fila,
        fila.estado,
        escapar(errores),
        escapar(datos),
      ].join(",");
    }),
  ];

  return new NextResponse(`\uFEFF${lineas.join("\r\n")}\r\n`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="errores-importacion-${id.slice(0, 8)}.csv"`,
      "cache-control": "no-store",
    },
  });
}
