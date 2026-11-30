import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AuthCard } from "@/features/auth/components/auth-card";
import { MfaPanel } from "@/features/auth/components/mfa-panel";
import { getSessionClaims, toAppClaims } from "@/lib/auth";
import { getCurrentProfile } from "@/lib/auth/profile";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";
export const metadata = { title: "Verificación en dos pasos" };

export default async function MfaPage() {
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

  if (profile.debe_cambiar_password) {
    redirect("/cambiar-password");
  }

  const app = toAppClaims(claims);
  const required = app.rol === "administrador" || app.rol === "superadmin";

  if (required && app.aal === "aal2") {
    return (
      <AuthCard
        title="Verificación completada"
        description="Tu sesión ya tiene el segundo factor verificado."
      >
        <Button asChild className="h-10 w-full">
          <Link href="/dashboard">Continuar al panel</Link>
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={required ? "Verificación en dos pasos" : "MFA opcional"}
      description={
        required
          ? "Los administradores deben proteger su cuenta con un segundo factor."
          : "Puedes añadir un segundo factor para proteger tu cuenta."
      }
      footer={
        !required && !profile.mfa_habilitado ? (
          <p>
            El MFA es opcional para tu rol. Puedes configurarlo ahora o más
            tarde desde tu perfil.
          </p>
        ) : undefined
      }
    >
      <MfaPanel required={required} mfaHabilitado={profile.mfa_habilitado} />
    </AuthCard>
  );
}
