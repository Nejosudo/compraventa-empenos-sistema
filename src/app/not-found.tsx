import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="space-y-2">
        <p className="text-text-muted font-mono text-xs tracking-widest">
          ERROR 404
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Esta página no existe
        </h1>
        <p className="text-text-secondary max-w-md text-sm">
          La ruta que buscas no está disponible o el módulo todavía no se ha
          habilitado.
        </p>
      </div>
      <Button asChild className="h-10">
        <Link href="/dashboard">Volver al panel</Link>
      </Button>
    </div>
  );
}
