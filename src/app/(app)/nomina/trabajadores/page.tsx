import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TrabajadorEditForm,
  TrabajadorForm,
} from "@/features/nomina/components/nomina-forms";
import { getTrabajadores } from "@/features/nomina/queries";
import { requireProfile } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Trabajadores" };

export default async function TrabajadoresPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    notFound();
  }

  const { trabajadores, error } = await getTrabajadores();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Trabajadores"
        description="Personas que reciben pagos de nómina en el local."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/nomina">Volver</Link>
          </Button>
        }
      />

      {error ? <p className="text-danger text-sm">{error}</p> : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Nuevo trabajador</CardTitle>
        </CardHeader>
        <CardContent>
          <TrabajadorForm />
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Trabajadores del local</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {trabajadores.length === 0 ? (
            <p className="text-text-muted text-sm">Aún no hay trabajadores.</p>
          ) : (
            trabajadores.map((trabajador) => (
              <div
                key={trabajador.id}
                className="border-border border-b py-2 last:border-b-0"
              >
                <TrabajadorEditForm trabajador={trabajador} />
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
