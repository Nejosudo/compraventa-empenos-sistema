"use client";

import { Download, LoaderCircle, Upload } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { crearImportacionAction } from "@/features/importacion/actions";
import { PLANTILLAS, type ModuloImportacion } from "@/features/importacion/csv";

export function ImportarCsv() {
  const router = useRouter();
  const [modulo, setModulo] = useState<ModuloImportacion>("clientes");
  const [pendiente, startTransition] = useTransition();
  const [mensaje, setMensaje] = useState<{
    tipo: "ok" | "error";
    texto: string;
  } | null>(null);
  const [importacionId, setImportacionId] = useState<string | null>(null);

  function enviar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMensaje(null);
    setImportacionId(null);

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const resultado = await crearImportacionAction(formData);

      if (!resultado.ok) {
        setMensaje({ tipo: "error", texto: resultado.message });
        return;
      }

      setImportacionId(resultado.id);
      setMensaje({
        tipo: "ok",
        texto: `Archivo validado: ${resultado.validas} fila(s) válida(s) de ${resultado.total}; ${resultado.errores} con error. Revisa la previsualización antes de aplicar.`,
      });
      router.refresh();
    });
  }

  const plantilla = PLANTILLAS[modulo];

  return (
    <div className="space-y-4">
      <div className="border-info-border bg-info-surface text-info rounded-xl border p-3 text-sm">
        Descarga la plantilla, complétala en Excel o Sheets y guárdala como CSV.
        No se escribe nada hasta que confirmes la previsualización. Los
        duplicados se omiten y las filas con error bloquean la aplicación.
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="text-text-muted text-xs">Módulo</span>
          <select
            value={modulo}
            onChange={(event) =>
              setModulo(event.target.value as ModuloImportacion)
            }
            className="border-input bg-background h-10 w-full rounded-lg border px-2 text-sm"
          >
            <option value="clientes">Clientes</option>
            <option value="articulos">Artículos e inventario inicial</option>
          </select>
        </label>

        <div className="flex items-end">
          <Button asChild variant="outline" className="h-10">
            <a href={`/api/importar/plantilla?modulo=${modulo}`}>
              <Download className="size-4" aria-hidden="true" />
              Descargar plantilla
            </a>
          </Button>
        </div>
      </div>

      <p className="text-text-muted text-xs">{plantilla.descripcion}</p>

      <form onSubmit={enviar} className="space-y-3">
        <input type="hidden" name="modulo" value={modulo} />
        <label className="block space-y-1 text-sm">
          <span className="text-text-muted text-xs">Archivo CSV</span>
          <input
            type="file"
            name="archivo"
            accept=".csv,text/csv"
            required
            className="border-input file:bg-surface-2 block w-full rounded-lg border p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:px-2 file:py-1 file:text-xs"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" className="h-10" disabled={pendiente}>
            {pendiente ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Upload className="size-4" aria-hidden="true" />
            )}
            Validar archivo
          </Button>
          <span className="text-text-muted text-xs">
            Máximo 5 MB y 5.000 filas.
          </span>
        </div>
      </form>

      {mensaje ? (
        <p
          className={
            mensaje.tipo === "ok"
              ? "border-success-border bg-success-surface text-success rounded-lg border p-3 text-sm"
              : "border-danger-border bg-danger-surface text-danger rounded-lg border p-3 text-sm"
          }
          role="status"
        >
          {mensaje.texto}
        </p>
      ) : null}

      {importacionId ? (
        <Button asChild variant="outline" className="h-10">
          <Link
            href={`/importar-exportar?vista=importar&importacion=${importacionId}`}
          >
            Ver previsualización
          </Link>
        </Button>
      ) : null}
    </div>
  );
}
