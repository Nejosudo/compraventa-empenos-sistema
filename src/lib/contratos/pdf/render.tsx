import "server-only";

import { renderToBuffer } from "@react-pdf/renderer";
import { ContratoPdf, type ContratoPdfProps } from "./documento";

export async function renderContratoPdf(
  props: ContratoPdfProps,
): Promise<Buffer> {
  return renderToBuffer(<ContratoPdf {...props} />);
}
