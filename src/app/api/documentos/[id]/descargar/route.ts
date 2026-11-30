import { NextResponse, type NextRequest } from "next/server";
import { getDocumentRedirectUrl } from "@/features/storage/download";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const result = await getDocumentRedirectUrl(id);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.message },
      { status: result.status },
    );
  }

  return NextResponse.redirect(result.url);
}
