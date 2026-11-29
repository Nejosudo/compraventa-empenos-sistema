import { redirect } from "next/navigation";
import { getSessionClaims } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const claims = await getSessionClaims();
  redirect(claims ? "/dashboard" : "/login");
}
