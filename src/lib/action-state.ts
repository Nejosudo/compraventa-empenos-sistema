export type ActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fields?: Record<string, string>;
  /** Se muestra una sola vez al crear/resetear una cuenta. */
  tempPassword?: string;
  /** Correo asociado a la clave temporal. */
  email?: string;
  /** Entidad creada o afectada, para enlazar al detalle. */
  entityId?: string;
};

export const initialActionState: ActionState = { status: "idle" };
