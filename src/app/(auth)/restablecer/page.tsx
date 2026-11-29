import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AuthCard } from "@/features/auth/components/auth-card";
import { NewPasswordForm } from "@/features/auth/components/new-password-form";
import { SetupNotice } from "@/features/auth/components/setup-notice";
import { getSessionClaims } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata = { title: "Definir contraseña" };

export default async function RestablecerPage() {
  if (!isSupabaseConfigured()) {
    return (
      <AuthCard
        title="Definir contraseña"
        description="Primero hay que conectar el proyecto con Supabase."
      >
        <SetupNotice />
      </AuthCard>
    );
  }

  const claims = await getSessionClaims();

  if (!claims) {
    return (
      <AuthCard
        title="Enlace no válido"
        description="El enlace de recuperación expiró o ya fue usado."
      >
        <div className="space-y-5">
          <div className="border-warning-border bg-warning-surface text-warning flex gap-3 rounded-lg border p-3 text-sm">
            <CircleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <p>
              Por seguridad, los enlaces de recuperación tienen vigencia
              limitada y solo se pueden usar una vez.
            </p>
          </div>
          <Button asChild className="h-10 w-full">
            <Link href="/recuperar">Solicitar un enlace nuevo</Link>
          </Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Define tu contraseña"
      description={`Cuenta: ${claims.email ?? "sin correo"}`}
      footer={
        <Link
          href="/login"
          className="text-primary-700 font-medium underline-offset-4 hover:underline"
        >
          Volver al ingreso
        </Link>
      }
    >
      <NewPasswordForm />
    </AuthCard>
  );
}
