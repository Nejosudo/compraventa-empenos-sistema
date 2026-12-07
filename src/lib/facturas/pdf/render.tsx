import "server-only";

import { renderToBuffer } from "@react-pdf/renderer";

import { FacturaPdf, type FacturaPdfProps } from "./documento";

export async function renderFacturaPdf(
  props: FacturaPdfProps,
): Promise<Buffer> {
  return renderToBuffer(<FacturaPdf {...props} />);
}
