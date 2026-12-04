import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GenerarContratoBoton } from "@/features/contratos/components/contrato-forms";
import { tituloContrato } from "@/lib/contratos/variables";

export function ContratoOficialCard({
  tipo,
  entidadTipo,
  entidadId,
  descripcion,
}: {
  tipo: string;
  entidadTipo: string;
  entidadId: string;
  descripcion?: string;
}) {
  return (
    <Card className="ring-border">
      <CardHeader>
        <CardTitle>{tituloContrato(tipo)} oficial</CardTitle>
        <CardDescription>
          {descripcion ??
            "Genera el PDF con snapshot inmutable, número único y hash de integridad."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <GenerarContratoBoton
          tipo={tipo}
          entidadTipo={entidadTipo}
          entidadId={entidadId}
        />
      </CardContent>
    </Card>
  );
}
