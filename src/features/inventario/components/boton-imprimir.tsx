"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BotonImprimir() {
  return (
    <Button type="button" className="h-10" onClick={() => window.print()}>
      <Printer aria-hidden="true" />
      Imprimir acta
    </Button>
  );
}
