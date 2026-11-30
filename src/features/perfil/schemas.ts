import { z } from "zod";

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalText = (max: number) =>
  z.preprocess(
    emptyToUndefined,
    z.string().trim().max(max, `Máximo ${max} caracteres.`).optional(),
  );

export const profileSchema = z.object({
  nombres: z.string().trim().min(1, "Obligatorio.").max(120),
  apellidos: z.string().trim().min(1, "Obligatorio.").max(120),
  documento: optionalText(40),
  telefono: optionalText(40),
});
