"use client";

import { LoaderCircle, Plus, Trash2 } from "lucide-react";
import { useActionState, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ClienteOpcion } from "@/features/compras/queries";
import {
  createVentaAction,
  obtenerSaldosFavorAction,
  validarRentabilidadAction,
  type SaldoFavorOpcion,
} from "@/features/ventas/actions";
import type { ArticuloVendible } from "@/features/ventas/queries";
import { initialActionState } from "@/lib/action-state";
import { formatCOP } from "@/lib/money";
import { METODOS_PAGO, METODO_PAGO_LABELS } from "@/lib/pagos";

type Pago = {
  monto: string;
  metodo_pago: string;
  referencia: string;
};

const PAGO_INICIAL: Pago = {
  monto: "",
  metodo_pago: "efectivo",
  referencia: "",
};

export function VentaForm({
  clientes,
  articulos,
  esAdmin,
}: {
  clientes: ClienteOpcion[];
  articulos: ArticuloVendible[];
  esAdmin: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    createVentaAction,
    initialActionState,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [articuloId, setArticuloId] = useState("");
  const [precio, setPrecio] = useState("0");
  const [descuento, setDescuento] = useState("0");
  const [impuestos, setImpuestos] = useState("0");
  const [pagos, setPagos] = useState<Pago[]>([{ ...PAGO_INICIAL }]);
  const [rentabilidad, setRentabilidad] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [validando, setValidando] = useState(false);
  const [errorRentabilidad, setErrorRentabilidad] = useState<string | null>(
    null,
  );
  const [saldosFavor, setSaldosFavor] = useState<SaldoFavorOpcion[]>([]);
  const [saldoFavorId, setSaldoFavorId] = useState("");

  const total =
    Math.max(0, Number(precio || 0) - Number(descuento || 0)) +
    Number(impuestos || 0);
  const saldoSeleccionado = saldosFavor.find(
    (saldo) => saldo.id === saldoFavorId,
  );
  const saldoMonto = Number(saldoSeleccionado?.monto ?? 0);
  const restante = Math.max(0, total - saldoMonto);
  const sumaPagos = pagos.reduce(
    (totalPago, pago) => totalPago + Number(pago.monto || 0),
    0,
  );

  function actualizarPago(index: number, campo: keyof Pago, valor: string) {
    setPagos((actuales) =>
      actuales.map((pago, i) =>
        i === index ? { ...pago, [campo]: valor } : pago,
      ),
    );
  }

  async function validar() {
    if (!articuloId) {
      setErrorRentabilidad("Selecciona un artículo.");
      return;
    }

    setValidando(true);
    setErrorRentabilidad(null);
    const result = await validarRentabilidadAction({
      articuloId,
      precio: Number(precio || 0),
      descuento: Number(descuento || 0),
    });
    setValidando(false);

    if (!result.ok) {
      setRentabilidad(null);
      setErrorRentabilidad(result.message);
      return;
    }

    setRentabilidad(result.data);
  }

  const requiereAutorizacion =
    rentabilidad !== null &&
    Boolean(rentabilidad.requiere_autorizacion);

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      <input type="hidden" name="pagos" value={JSON.stringify(pagos)} />
      <input type="hidden" name="saldo_favor_id" value={saldoFavorId} />

      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos registrar la venta</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-sm font-semibold">Cliente y artículo</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="venta_cliente">Cliente</Label>
            <select
              id="venta_cliente"
              name="cliente_id"
              required
              onChange={async (event) => {
                const clienteId = event.target.value;
                setSaldoFavorId("");
                setSaldosFavor([]);
                if (!clienteId) return;
                const result = await obtenerSaldosFavorAction(clienteId);
                if (result.ok) setSaldosFavor(result.saldos);
              }}
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              <option value="">Selecciona un cliente</option>
              {clientes.map((cliente) => {
                const nombre =
                  cliente.razon_social ??
                  [cliente.nombres, cliente.apellidos]
                    .filter(Boolean)
                    .join(" ");
                return (
                  <option key={cliente.id} value={cliente.id}>
                    {cliente.documento} · {nombre || "Sin nombre"}
                  </option>
                );
              })}
            </select>
          </div>
          {saldosFavor.length > 0 ? (
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="venta_saldo_favor">Saldo a favor</Label>
              <select
                id="venta_saldo_favor"
                value={saldoFavorId}
                onChange={(event) => {
                  const value = event.target.value;
                  setSaldoFavorId(value);
                  const saldo = saldosFavor.find((item) => item.id === value);
                  const nuevoRestante = Math.max(
                    0,
                    total - Number(saldo?.monto ?? 0),
                  );
                  setPagos([
                    { ...PAGO_INICIAL, monto: String(nuevoRestante) },
                  ]);
                }}
                className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
              >
                <option value="">No aplicar saldo</option>
                {saldosFavor.map((saldo) => (
                  <option key={saldo.id} value={saldo.id}>
                    {formatCOP(saldo.monto)} · {saldo.metodo_pago}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="venta_articulo">Artículo disponible</Label>
            <select
              id="venta_articulo"
              name="articulo_id"
              required
              value={articuloId}
              onChange={(event) => {
                const value = event.target.value;
                setArticuloId(value);
                const articulo = articulos.find((item) => item.id === value);
                if (articulo) {
                  setPrecio(String(articulo.precio_venta));
                  setPagos([{ ...PAGO_INICIAL, monto: String(articulo.precio_venta) }]);
                }
                setRentabilidad(null);
              }}
              className="border-input h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm"
            >
              <option value="">Selecciona un artículo</option>
              {articulos.map((articulo) => (
                <option key={articulo.id} value={articulo.id}>
                  {articulo.codigo_interno} · {articulo.descripcion} ·{" "}
                  {formatCOP(articulo.precio_venta)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="space-y-4 border-t border-border pt-5">
        <h2 className="text-sm font-semibold">Precio y pagos</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="venta_precio">Precio de venta</Label>
            <Input
              id="venta_precio"
              name="precio_venta"
              type="number"
              min={0.01}
              step="0.01"
              required
              value={precio}
              onChange={(event) => {
                setPrecio(event.target.value);
                setRentabilidad(null);
              }}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="venta_descuento">Descuento</Label>
            <Input
              id="venta_descuento"
              name="descuento"
              type="number"
              min={0}
              step="0.01"
              value={descuento}
              onChange={(event) => {
                setDescuento(event.target.value);
                setRentabilidad(null);
              }}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="venta_impuestos">Impuestos</Label>
            <Input
              id="venta_impuestos"
              name="impuestos"
              type="number"
              min={0}
              step="0.01"
              value={impuestos}
              onChange={(event) => setImpuestos(event.target.value)}
              className="h-10"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={validar}
            disabled={validando || !articuloId}
          >
            {validando ? <LoaderCircle className="animate-spin" /> : null}
            Validar rentabilidad
          </Button>
          {errorRentabilidad ? (
            <p className="text-danger text-xs">{errorRentabilidad}</p>
          ) : null}
          {rentabilidad ? (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {rentabilidad.disponible === false ? (
                <span className="text-danger">Artículo no disponible</span>
              ) : requiereAutorizacion ? (
                <span className="text-warning">
                  Requiere autorización ({String(rentabilidad.motivo ?? "revisar")})
                </span>
              ) : (
                <span className="text-success">Venta rentable</span>
              )}
              {esAdmin && rentabilidad.costo_total !== undefined ? (
                <span className="text-text-muted">
                  Costo {formatCOP(Number(rentabilidad.costo_total))} · Utilidad{" "}
                  {formatCOP(Number(rentabilidad.utilidad))} · Margen{" "}
                  {(Number(rentabilidad.margen) * 100).toFixed(1)}%
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Pagos</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPagos((actuales) => [...actuales, { ...PAGO_INICIAL }])}
            >
              <Plus aria-hidden="true" />
              Agregar pago
            </Button>
          </div>

          {pagos.map((pago, index) => (
            <div
              key={index}
              className="grid gap-2 sm:grid-cols-[140px_140px_1fr_auto]"
            >
              <select
                value={pago.metodo_pago}
                onChange={(event) =>
                  actualizarPago(index, "metodo_pago", event.target.value)
                }
                className="border-input h-9 rounded-lg border bg-transparent px-2 text-sm"
              >
                {METODOS_PAGO.map((metodo) => (
                  <option key={metodo} value={metodo}>
                    {METODO_PAGO_LABELS[metodo]}
                  </option>
                ))}
              </select>
              <Input
                type="number"
                min={0.01}
                step="0.01"
                placeholder="Monto"
                value={pago.monto}
                onChange={(event) =>
                  actualizarPago(index, "monto", event.target.value)
                }
                className="h-9"
              />
              <Input
                placeholder="Referencia"
                value={pago.referencia}
                onChange={(event) =>
                  actualizarPago(index, "referencia", event.target.value)
                }
                className="h-9"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setPagos((actuales) =>
                    actuales.length === 1
                      ? actuales
                      : actuales.filter((_, i) => i !== index),
                  )
                }
                disabled={pagos.length === 1}
                aria-label="Eliminar pago"
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          ))}

          <p
            className={
              Math.abs(sumaPagos - total) < 0.01
                ? "text-success text-xs"
                : "text-danger text-xs"
            }
          >
            Total {formatCOP(total)}
            {saldoMonto > 0 ? ` · Saldo a favor ${formatCOP(saldoMonto)}` : ""}
            {" · "}A pagar {formatCOP(restante)} · Pagos{" "}
            {formatCOP(sumaPagos)}
            {Math.abs(sumaPagos - restante) >= 0.01
              ? " · La suma debe igualar el saldo a pagar."
              : ""}
          </p>
        </div>
      </section>

      <section className="space-y-4 border-t border-border pt-5">
        <h2 className="text-sm font-semibold">Traspaso y autorización</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="con_traspaso" value="true" />
            La venta incluye traspaso
          </label>
          <div className="space-y-2">
            <Label htmlFor="venta_costo_traspaso">Costo de traspaso asumido</Label>
            <Input
              id="venta_costo_traspaso"
              name="costo_traspaso"
              type="number"
              min={0}
              step="0.01"
              defaultValue={0}
              className="h-10"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="venta_nota_traspaso">Nota de traspaso</Label>
            <Input id="venta_nota_traspaso" name="nota_traspaso" className="h-10" />
          </div>
          {esAdmin ? (
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="venta_autorizacion">
                Motivo de autorización (si hay pérdida o margen bajo)
              </Label>
              <Input
                id="venta_autorizacion"
                name="autorizacion_motivo"
                className="h-10"
              />
            </div>
          ) : null}
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="venta_observaciones">Observaciones</Label>
            <textarea
              id="venta_observaciones"
              name="observaciones"
              rows={2}
              className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
            />
          </div>
        </div>
      </section>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar venta
      </Button>
    </form>
  );
}
