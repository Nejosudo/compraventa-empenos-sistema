"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Input } from "@/components/ui/input";

export function GlobalSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");

  function buscar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const texto = q.trim();

    if (texto.length < 2) {
      return;
    }

    router.push(`/buscar?q=${encodeURIComponent(texto)}`);
  }

  return (
    <form
      onSubmit={buscar}
      role="search"
      className="relative hidden w-full max-w-xs md:block"
    >
      <Search
        className="text-text-muted pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2"
        aria-hidden="true"
      />
      <Input
        type="search"
        value={q}
        onChange={(event) => setQ(event.target.value)}
        placeholder="Buscar cliente, placa, factura…"
        aria-label="Búsqueda global"
        className="h-9 pl-8"
      />
    </form>
  );
}
