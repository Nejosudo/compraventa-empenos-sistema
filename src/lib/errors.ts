/**
 * Modelo de errores de la aplicación (Documentation/03-arquitectura.md §9).
 * Los mensajes al usuario son claros y en español; el código es estable para
 * soporte y pruebas. Nunca se devuelve stack ni detalle de PostgreSQL.
 */
export type AppErrorCode =
  | "AUTH_001"
  | "AUTH_002"
  | "VAL_001"
  | "EMP_001"
  | "FIN_001"
  | "INV_001"
  | "CAJ_001"
  | "DOC_001"
  | "SYS_001";

export type AppResult<T> =
  | { ok: true; data: T; requestId: string }
  | {
      ok: false;
      code: AppErrorCode;
      message: string;
      fields?: Record<string, string>;
      requestId: string;
    };

export function newRequestId(): string {
  return crypto.randomUUID();
}

export function appError(
  code: AppErrorCode,
  message: string,
  options: {
    fields?: Record<string, string>;
    requestId?: string;
  } = {},
): Extract<AppResult<never>, { ok: false }> {
  return {
    ok: false,
    code,
    message,
    fields: options.fields,
    requestId: options.requestId ?? newRequestId(),
  };
}

export function appOk<T>(
  data: T,
  requestId: string = newRequestId(),
): AppResult<T> {
  return { ok: true, data, requestId };
}

/** Mensaje genérico para errores inesperados. El detalle va al log. */
export function unexpectedErrorMessage(): string {
  return "Ocurrió un error inesperado. Intenta de nuevo o contacta a soporte.";
}
