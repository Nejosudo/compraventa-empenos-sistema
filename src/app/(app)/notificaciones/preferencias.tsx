"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { guardarPreferenciaAction } from "@/features/notificaciones/actions";
import {
  etiquetaTipo,
  type PreferenciaNotificacion,
} from "@/features/notificaciones/format";

export function PreferenciasNotificacion({
  preferencias,
}: {
  preferencias: PreferenciaNotificacion[];
}) {
  const router = useRouter();
  const [pendiente, startTransition] = useTransition();
  const [valores, setValores] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      preferencias.map((preferencia) => [preferencia.tipo, preferencia.activo]),
    ),
  );
  const [error, setError] = useState<string | null>(null);

  function cambiar(tipo: string, activo: boolean) {
    setError(null);
    setValores((previos) => ({ ...previos, [tipo]: activo }));

    startTransition(async () => {
      const resultado = await guardarPreferenciaAction({ tipo, activo });

      if (!resultado.ok) {
        setError(resultado.message);
        setValores((previos) => ({ ...previos, [tipo]: !activo }));
        return;
      }

      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      {preferencias.map((preferencia) => {
        const activo = valores[preferencia.tipo] ?? preferencia.activo;

        return (
          <label
            key={preferencia.tipo}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span>{etiquetaTipo(preferencia.tipo)}</span>
            <input
              type="checkbox"
              checked={activo}
              disabled={pendiente}
              onChange={(event) =>
                cambiar(preferencia.tipo, event.target.checked)
              }
              className="size-4 accent-[var(--primary)]"
            />
          </label>
        );
      })}
      {error ? (
        <p className="text-danger text-xs" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
