import "server-only";

import { renderToBuffer } from "@react-pdf/renderer";

import { ReportePdf, type ReportePdfProps } from "./documento";

export async function renderReportePdf(
  props: ReportePdfProps,
): Promise<Buffer> {
  return renderToBuffer(<ReportePdf {...props} />);
}
