"use client";

import { LoaderCircle } from "lucide-react";
import { useEffect, useActionState } from "react";

import { Button } from "@/components/ui/button";
import {
  generarFacturaPdfAction,
  imprimirFacturaAction,
  prepararReciboAction,
} from "@/features/facturas/actions";
import { initialActionState } from "@/lib/action-state";

function ErrorText({ message }: { message: string }) {
  return <p className="text-danger text-xs">{message}</p>;
}

export function BotonGenerarPdfFactura({
  facturaId,
  forzar = false,
  label,
}: {
  facturaId: string;
  forzar?: boolean;
  label?: string;
}) {
  const [state, formAction, pending] = useActionState(
    generarFacturaPdfAction,
    initialActionState,
  );

  return (
    <form action={formAction}>
      <input type="hidden" name="factura_id" value={facturaId} />
      <input type="hidden" name="forzar" value={String(forzar)} />
      <Button type="submit" variant="outline" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        {label ?? (forzar ? "Reintentar PDF" : "Generar PDF")}
      </Button>
      {state.status === "error" && state.message ? (
        <ErrorText message={state.message} />
      ) : null}
    </form>
  );
}

export function BotonImprimirFactura({
  facturaId,
  copia = false,
}: {
  facturaId: string;
  copia?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    imprimirFacturaAction,
    initialActionState,
  );

  useEffect(() => {
    if (state.status !== "success") return;
    let banner: HTMLDivElement | null = null;
    let style: HTMLStyleElement | null = null;

    if (copia) {
      banner = document.createElement("div");
      banner.id = "copia-impresion";
      banner.textContent = "COPIA";
      Object.assign(banner.style, {
        position: "fixed",
        top: "120px",
        left: "0",
        right: "0",
        display: "none",
        justifyContent: "center",
        zIndex: "9999",
        color: "#000",
        fontFamily: "Arial, sans-serif",
        fontSize: "42px",
        fontWeight: "900",
        letterSpacing: "10px",
        opacity: "0.7",
        transform: "rotate(-8deg)",
      } as Partial<CSSStyleDeclaration>);
      style = document.createElement("style");
      style.textContent =
        "@media print { #copia-impresion { display: flex !important; } }";
      document.body.append(style, banner);
    }

    window.print();

    const limpiar = () => {
      banner?.remove();
      style?.remove();
    };
    window.addEventListener("afterprint", limpiar, { once: true });

    return () => {
      window.removeEventListener("afterprint", limpiar);
      limpiar();
    };
  }, [state, copia]);

  return (
    <form action={formAction} className="print:hidden">
      <input type="hidden" name="factura_id" value={facturaId} />
      <input type="hidden" name="copia" value={String(copia)} />
      <Button type="submit" variant="outline" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        {copia ? "Imprimir copia" : "Imprimir"}
      </Button>
      {state.status === "error" && state.message ? (
        <ErrorText message={state.message} />
      ) : null}
    </form>
  );
}

export function BotonRecibo({
  origenTipo,
  origenId,
}: {
  origenTipo: "empeno_pago" | "financiamiento_pago" | "ahorro_movimiento";
  origenId: string;
}) {
  const [state, formAction, pending] = useActionState(
    prepararReciboAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="inline">
      <input type="hidden" name="origen_tipo" value={origenTipo} />
      <input type="hidden" name="origen_id" value={origenId} />
      <Button
        type="submit"
        variant="ghost"
        size="sm"
        className="h-8 px-2 text-xs"
        disabled={pending}
      >
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Recibo
      </Button>
      {state.status === "error" && state.message ? (
        <ErrorText message={state.message} />
      ) : null}
    </form>
  );
}
