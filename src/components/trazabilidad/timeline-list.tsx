"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  describirEvento,
  enlaceEvento,
  estiloAccion,
  formatearFechaEfectiva,
  formatearFechaEvento,
  formatearMontoEvento,
  tiposDeEvento,
  type TimelineEvento,
} from "@/features/trazabilidad/format";
import { todayBusinessDate } from "@/lib/dates";

function fechaBogota(fecha: string): string {
  return todayBusinessDate(new Date(fecha));
}

export function TimelineList({ eventos }: { eventos: TimelineEvento[] }) {
  const [tipo, setTipo] = useState("todos");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  const tipos = useMemo(() => tiposDeEvento(eventos), [eventos]);

  const filtrados = useMemo(
    () =>
      eventos.filter((evento) => {
        if (tipo !== "todos" && evento.tabla !== tipo) {
          return false;
        }

        const fecha = fechaBogota(evento.fecha);

        if (desde && fecha < desde) {
          return false;
        }

        if (hasta && fecha > hasta) {
          return false;
        }

        return true;
      }),
    [eventos, tipo, desde, hasta],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        <label className="space-y-1 text-xs">
          <span className="text-text-muted">Tipo de evento</span>
          <select
            value={tipo}
            onChange={(event) => setTipo(event.target.value)}
            className="border-input bg-background h-8 rounded-lg border px-2 text-sm"
          >
            <option value="todos">Todos</option>
            {tipos.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.etiqueta}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-xs">
          <span className="text-text-muted">Desde</span>
          <Input
            type="date"
            value={desde}
            max={hasta || undefined}
            onChange={(event) => setDesde(event.target.value)}
            className="h-8"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="text-text-muted">Hasta</span>
          <Input
            type="date"
            value={hasta}
            min={desde || undefined}
            onChange={(event) => setHasta(event.target.value)}
            className="h-8"
          />
        </label>
        {(tipo !== "todos" || desde || hasta) && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setTipo("todos");
              setDesde("");
              setHasta("");
            }}
          >
            Limpiar
          </Button>
        )}
        <span className="text-text-muted ml-auto text-xs">
          {filtrados.length} de {eventos.length} eventos
        </span>
      </div>

      {eventos.length === 0 ? (
        <p className="text-text-muted text-sm">
          Esta entidad todavía no tiene eventos registrados.
        </p>
      ) : filtrados.length === 0 ? (
        <p className="text-text-muted text-sm">
          No hay eventos con los filtros seleccionados.
        </p>
      ) : (
        <ol className="border-border space-y-0 border-l">
          {filtrados.map((evento) => {
            const enlace = enlaceEvento(evento);
            const monto = formatearMontoEvento(evento);
            const fechaEfectiva = formatearFechaEfectiva(evento);

            return (
              <li
                key={evento.id}
                className="relative space-y-1 pb-4 pl-4 last:pb-0"
              >
                <span
                  className="border-border bg-card absolute top-1 -left-[5px] size-2.5 rounded-full border"
                  aria-hidden="true"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${estiloAccion(evento.accion)}`}
                  >
                    {describirEvento(evento)}
                  </span>
                  <span className="text-text-muted text-xs">
                    {formatearFechaEvento(evento)}
                  </span>
                  {monto ? (
                    <span className="money text-xs">{monto}</span>
                  ) : null}
                </div>
                <p className="text-text-secondary text-xs">
                  {evento.actor_email ?? "Sistema"}
                  {evento.actor_rol ? ` · ${evento.actor_rol}` : ""}
                  {evento.estado ? ` · Estado: ${evento.estado}` : ""}
                  {fechaEfectiva ? ` · Fecha de negocio: ${fechaEfectiva}` : ""}
                </p>
                {evento.descripcion ? (
                  <p className="text-text-secondary text-xs">
                    {evento.descripcion}
                  </p>
                ) : null}
                {evento.motivo ? (
                  <p className="text-text-muted text-xs">
                    Motivo: {evento.motivo}
                  </p>
                ) : null}
                {enlace ? (
                  <Link
                    href={enlace}
                    className="text-primary text-xs underline-offset-4 hover:underline"
                  >
                    Ver detalle
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
