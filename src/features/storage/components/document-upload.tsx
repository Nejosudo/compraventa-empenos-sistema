"use client";

import imageCompression from "browser-image-compression";
import { LoaderCircle, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  confirmDocumentAction,
  createUploadTargetAction,
  type EntidadDocumento,
} from "@/features/storage/actions";
import { formatBytes } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

const MAX_SIZE = 10 * 1024 * 1024;

export function DocumentUpload({
  entidadTipo = "local",
  entidadId,
  soloImagen = false,
  titulo = "documento",
}: {
  entidadTipo?: EntidadDocumento;
  entidadId?: string;
  soloImagen?: boolean;
  titulo?: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const accept = soloImagen
    ? "image/jpeg,image/png,image/webp"
    : ".pdf,.docx,image/jpeg,image/png,image/webp";

  async function subir() {
    if (!file) {
      setError("Selecciona un archivo.");
      return;
    }

    if (file.size > MAX_SIZE) {
      setError("El archivo supera el límite de 10 MB.");
      return;
    }

    setBusy(true);
    setError(null);
    setSuccess(null);

    let uploadFile = file;

    try {
      if (file.type.startsWith("image/")) {
        const compressed = await imageCompression(file, {
          maxWidthOrHeight: 1600,
          maxSizeMB: 0.5,
          fileType: "image/webp",
          initialQuality: 0.8,
          useWebWorker: true,
        });

        uploadFile = new File(
          [compressed],
          file.name.replace(/\.[^.]+$/, "") + ".webp",
          { type: "image/webp" },
        );
      }
    } catch {
      setBusy(false);
      setError("No se pudo comprimir la imagen. Prueba con otro archivo.");
      return;
    }

    if (soloImagen && !uploadFile.type.startsWith("image/")) {
      setBusy(false);
      setError("Selecciona una imagen JPG, PNG o WebP.");
      return;
    }

    const target = await createUploadTargetAction({
      nombre: uploadFile.name,
      mime: uploadFile.type,
      size: uploadFile.size,
      entidadTipo,
      entidadId,
    });

    if (!target.ok) {
      setBusy(false);
      setError(target.message);
      return;
    }

    const supabase = createClient();
    const { error: uploadError } = await supabase.storage
      .from(target.bucket)
      .uploadToSignedUrl(target.path, target.token, uploadFile, {
        contentType: uploadFile.type,
        upsert: false,
      });

    if (uploadError) {
      setBusy(false);
      setError("No se pudo subir el archivo. Intenta de nuevo.");
      return;
    }

    const result = await confirmDocumentAction({
      bucket: target.bucket,
      path: target.path,
      nombre: uploadFile.name,
      mime: uploadFile.type,
      entidadTipo,
      entidadId,
    });

    setBusy(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setSuccess(result.message ?? "Documento guardado.");
    setFile(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }

    router.refresh();
  }

  return (
    <div className="space-y-3">
      {error ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos subir el archivo</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {success ? (
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>Archivo cargado</AlertTitle>
          <AlertDescription className="text-success">
            {success}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setSuccess(null);
            setError(null);
          }}
          className="file:bg-surface-2 h-10 file:mr-3 file:rounded-md file:border-0 file:px-2 file:py-1 file:text-xs"
        />
        <Button
          type="button"
          className="h-10"
          onClick={subir}
          disabled={busy || !file}
        >
          {busy ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <Upload aria-hidden="true" />
          )}
          {busy ? "Subiendo…" : `Subir ${titulo}`}
        </Button>
      </div>

      <p className="text-text-muted text-xs">
        {soloImagen
          ? "JPG, PNG o WebP. Máximo 10 MB. Las imágenes se comprimen automáticamente a WebP (< 500 KB)."
          : "PDF, DOCX, JPG, PNG o WebP. Máximo 10 MB. Las imágenes se comprimen automáticamente a WebP (< 500 KB)."}
        {file ? ` Archivo: ${file.name} (${formatBytes(file.size)}).` : ""}
      </p>
    </div>
  );
}
