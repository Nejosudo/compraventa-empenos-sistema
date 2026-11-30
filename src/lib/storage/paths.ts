export const STORAGE_BUCKETS = [
  "operativo",
  "sensible",
  "contratos",
  "facturas",
  "importaciones",
  "exportaciones",
  "temporales",
] as const;

export type StorageBucket = (typeof STORAGE_BUCKETS)[number];

export const LOCAL_DOCUMENTS_BUCKET: StorageBucket = "sensible";

const MIME_EXTENSIONS: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "text/csv": "csv",
  "application/zip": "zip",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.ms-excel": "xls",
};

const ALLOWED_BY_BUCKET: Record<StorageBucket, string[]> = {
  operativo: ["application/pdf", "image/jpeg", "image/png", "image/webp"],
  sensible: [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  contratos: ["application/pdf"],
  facturas: ["application/pdf"],
  importaciones: [
    "text/csv",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
  ],
  exportaciones: ["application/zip", "text/csv", "application/pdf"],
  temporales: ["application/pdf", "image/jpeg", "image/png", "image/webp"],
};

export function extensionForMime(mime: string): string | null {
  return MIME_EXTENSIONS[mime.toLowerCase()] ?? null;
}

export function isAllowedMime(bucket: StorageBucket, mime: string): boolean {
  return ALLOWED_BY_BUCKET[bucket].includes(mime.toLowerCase());
}

export function safeFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "documento";
  return base.replace(/[\u0000-\u001f<>:"|?*]/g, "_").slice(0, 200);
}

export function buildDocumentPath({
  localId,
  entidadId,
  mime,
  carpeta = "documentos",
}: {
  localId: string;
  entidadId: string;
  mime: string;
  carpeta?: string;
}): string {
  const extension = extensionForMime(mime);

  if (!extension) {
    throw new Error("Tipo de archivo no permitido.");
  }

  return `${localId}/${carpeta}/${entidadId}/${crypto.randomUUID()}.${extension}`;
}

export function pathBelongsToLocal(path: string, localId: string): boolean {
  return path.startsWith(`${localId}/`) && !path.includes("..");
}
