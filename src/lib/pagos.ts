export const METODOS_PAGO = [
  "efectivo",
  "transferencia",
  "tarjeta",
  "nequi",
  "daviplata",
  "otro",
] as const;

export type MetodoPago = (typeof METODOS_PAGO)[number];

export const METODO_PAGO_LABELS: Record<MetodoPago, string> = {
  efectivo: "Efectivo",
  transferencia: "Transferencia",
  tarjeta: "Tarjeta",
  nequi: "Nequi",
  daviplata: "Daviplata",
  otro: "Otro",
};
