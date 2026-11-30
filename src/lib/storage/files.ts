import "server-only";

import { createHash } from "node:crypto";
import { fileTypeFromBuffer } from "file-type";
import { isAllowedMime, type StorageBucket } from "@/lib/storage/paths";

export type ValidatedFile = {
  buffer: Buffer;
  hashSha256: string;
  mime: string;
  size: number;
};

export async function validateBlob(
  blob: Blob,
  bucket: StorageBucket,
): Promise<ValidatedFile> {
  const buffer = Buffer.from(await blob.arrayBuffer());

  if (buffer.length === 0) {
    throw new Error("El archivo está vacío.");
  }

  const detected = await fileTypeFromBuffer(buffer);
  const mime = detected?.mime ?? blob.type;
  const normalized = mime.toLowerCase();

  if (!isAllowedMime(bucket, normalized)) {
    throw new Error(
      "El contenido del archivo no corresponde a un tipo permitido.",
    );
  }

  return {
    buffer,
    hashSha256: createHash("sha256").update(buffer).digest("hex"),
    mime: normalized,
    size: buffer.length,
  };
}
