import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DocumentDownloadButton({
  documentoId,
}: {
  documentoId: string;
}) {
  return (
    <Button asChild variant="ghost" size="sm">
      <a
        href={`/api/documentos/${documentoId}/descargar`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Download aria-hidden="true" />
        Descargar
      </a>
    </Button>
  );
}
