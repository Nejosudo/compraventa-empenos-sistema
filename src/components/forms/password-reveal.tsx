"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function PasswordReveal({
  password,
  email,
}: {
  password: string;
  email?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="border-warning-border bg-warning-surface space-y-4 rounded-xl border p-4">
      <div className="text-warning space-y-1 text-sm">
        <p className="font-semibold">
          Clave temporal — se muestra una sola vez
        </p>
        <p>
          Cópiala y entrégala a la persona. Deberá cambiarla en el primer
          ingreso.
        </p>
      </div>

      {email ? (
        <div className="text-sm">
          <p className="text-text-muted text-xs">Usuario</p>
          <p className="font-medium break-all">{email}</p>
        </div>
      ) : null}

      <div className="flex items-center gap-2">
        <code className="border-border min-w-0 flex-1 rounded-lg border bg-white p-2 font-mono text-sm break-all">
          {password}
        </code>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={copiar}
          aria-label="Copiar clave temporal"
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        </Button>
      </div>
    </div>
  );
}
