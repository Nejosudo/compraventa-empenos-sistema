import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PlantillaContratoForm } from "@/features/contratos/components/contrato-forms";
import { getPlantillasContrato } from "@/features/contratos/queries";
import { requireProfile } from "@/lib/auth/guards";
import { tituloContrato } from "@/lib/contratos/variables";

export const dynamic = "force-dynamic";
export const metadata = { title: "Plantillas de contrato" };

const ESTADO_LABELS: Record<string, string> = {
  borrador: "Borrador",
  publicada: "Publicada",
  archivada: "Archivada",
};

export default async function PlantillasContratoPage() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "superadmin") {
    notFound();
  }

  const { plantillas, error } = await getPlantillasContrato();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plantillas de contrato"
        description="Contenido versionado, variables y revisión legal antes de publicar."
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/configuracion">Volver</Link>
          </Button>
        }
      />

      {error ? <p className="text-danger text-sm">{error}</p> : null}

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Nueva plantilla</CardTitle>
        </CardHeader>
        <CardContent>
          <PlantillaContratoForm />
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Plantillas del local</CardTitle>
        </CardHeader>
        <CardContent>
          {plantillas.length === 0 ? (
            <p className="text-text-muted text-sm">Aún no hay plantillas.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table className="min-w-[820px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Versión</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Revisión legal</TableHead>
                    <TableHead>Revisor</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {plantillas.map((plantilla) => (
                    <TableRow key={plantilla.id}>
                      <TableCell className="text-xs">
                        {tituloContrato(plantilla.tipo)}
                      </TableCell>
                      <TableCell className="max-w-56 truncate text-sm">
                        {plantilla.nombre}
                      </TableCell>
                      <TableCell className="text-xs">
                        v{plantilla.version}
                      </TableCell>
                      <TableCell className="text-xs">
                        {ESTADO_LABELS[plantilla.estado] ?? plantilla.estado}
                      </TableCell>
                      <TableCell className="text-xs">
                        {plantilla.revisada_legal ? "Sí" : "No"}
                      </TableCell>
                      <TableCell className="text-xs">
                        {plantilla.revisor_nombre ?? "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link
                            href={`/configuracion/plantillas/${plantilla.id}`}
                          >
                            Abrir
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
