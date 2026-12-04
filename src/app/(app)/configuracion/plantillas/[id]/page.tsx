import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArchivarPlantillaContratoForm,
  EditarPlantillaContratoForm,
  PublicarPlantillaContratoForm,
} from "@/features/contratos/components/contrato-forms";
import { getPlantillaContrato } from "@/features/contratos/queries";
import { requireProfile } from "@/lib/auth/guards";
import { formatDateTime } from "@/lib/dates";
import { extraerVariablesContrato, tituloContrato } from "@/lib/contratos/variables";

export const dynamic = "force-dynamic";
export const metadata = { title: "Plantilla de contrato" };

const ESTADO_LABELS: Record<string, string> = {
  borrador: "Borrador",
  publicada: "Publicada",
  archivada: "Archivada",
};

export default async function PlantillaContratoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "superadmin") {
    notFound();
  }

  const { id } = await params;
  const { plantilla } = await getPlantillaContrato(id);

  if (!plantilla) {
    notFound();
  }

  const variables = extraerVariablesContrato(plantilla.contenido);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${tituloContrato(plantilla.tipo)} v${plantilla.version}`}
        description={`${ESTADO_LABELS[plantilla.estado] ?? plantilla.estado} · ${plantilla.nombre}`}
        actions={
          <Button asChild variant="outline" className="h-10">
            <Link href="/configuracion/plantillas">Volver</Link>
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Contenido</CardTitle>
            <CardDescription>
              Guardar crea una versión nueva; los contratos emitidos conservan su
              versión.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EditarPlantillaContratoForm
              plantilla={{
                id: plantilla.id,
                tipo: plantilla.tipo,
                nombre: plantilla.nombre,
                contenido: plantilla.contenido,
                revisada_legal: plantilla.revisada_legal,
                revisor_nombre: plantilla.revisor_nombre,
              }}
            />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="ring-border">
            <CardHeader>
              <CardTitle>Variables detectadas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-xs">
              {variables.length === 0 ? (
                <p className="text-text-muted">Sin variables.</p>
              ) : (
                variables.map((variable) => (
                  <p key={variable} className="font-mono">
                    {`{{${variable}}}`}
                  </p>
                ))
              )}
            </CardContent>
          </Card>

          {plantilla.estado !== "publicada" ? (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle>Publicar</CardTitle>
                <CardDescription>
                  Solo una plantilla publicada y revisada se usa para generar.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PublicarPlantillaContratoForm plantillaId={plantilla.id} />
              </CardContent>
            </Card>
          ) : (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle>Archivar</CardTitle>
                <CardDescription>
                  Los contratos emitidos no se alteran.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ArchivarPlantillaContratoForm plantillaId={plantilla.id} />
              </CardContent>
            </Card>
          )}

          <p className="text-text-muted text-xs">
            Revisada:{" "}
            {plantilla.revisada_en
              ? formatDateTime(plantilla.revisada_en)
              : "—"}
          </p>
        </div>
      </div>
    </div>
  );
}
