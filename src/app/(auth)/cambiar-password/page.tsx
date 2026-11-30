import { redirect } from "next/navigation";
import { AuthCard } from "@/features/auth/components/auth-card";
import { ChangePasswordForm } from "@/features/auth/components/change-password-form";
import { getSessionClaims } from "@/lib/auth";
import { getCurrentProfile } from "@/lib/auth/profile";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cambiar contraseña" };

export default async function CambiarPasswordPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const claims = await getSessionClaims();

  if (!claims) {
    redirect("/login");
  }

  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/login?error=sin-perfil");
  }

  if (!profile.debe_cambiar_password) {
    redirect("/dashboard");
  }

  return (
    <AuthCard
      title="Cambia tu contraseña"
      description="Es tu primer ingreso o un administrador reseteó tu clave. Define una contraseña personal para continuar."
    >
      <ChangePasswordForm />
    </AuthCard>
  );
}
