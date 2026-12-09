import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ErrorState } from "@/components/feedback/states";
import { getTimeline } from "@/features/trazabilidad/queries";

import { TimelineList } from "./timeline-list";

export async function EntidadTimeline({
  entidadTipo,
  entidadId,
  titulo = "Trazabilidad",
  descripcion = "Historia de la entidad con actor, fecha, monto y motivo.",
}: {
  entidadTipo: string;
  entidadId: string;
  titulo?: string;
  descripcion?: string;
}) {
  const { eventos, error } = await getTimeline(entidadTipo, entidadId);

  return (
    <Card className="ring-border">
      <CardHeader>
        <CardTitle>{titulo}</CardTitle>
        <CardDescription>{descripcion}</CardDescription>
      </CardHeader>
      <CardContent>
        {error ? (
          <ErrorState
            title="No se pudo cargar la trazabilidad"
            description={error}
          />
        ) : (
          <TimelineList eventos={eventos} />
        )}
      </CardContent>
    </Card>
  );
}
