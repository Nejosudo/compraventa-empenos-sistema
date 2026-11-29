import { redirect } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AuthCard } from "@/features/auth/components/auth-card";
import { LoginForm } from "@/features/auth/components/login-form";
import { SetupNotice } from "@/features/auth/components/setup-notice";
import { getSessionClaims } from "@/lib/auth";
import { safeNextPath } from "@/lib/safe-redirect";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata = { title: "Iniciar sesión" };

const NOTICES: Record<string, string> = {
  "clave-actualizada":
    "Tu contraseña fue actualizada. Ingresa con la nueva clave.",
  "sesion-cerrada": "Tu sesión se cerró correctamente.",
};

type SearchParams = Promise<{
  next?: string;
  mensaje?: string;
  error?: string;
}>;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const next = safeNextPath(params.next);

  if (!isSupabaseConfigured()) {
    return (
      <AuthCard
        title="Acceso al sistema"
        description="Antes de ingresar hay que conectar el proyecto con Supabase."
      >
        <SetupNotice />
      </AuthCard>
    );
  }

  const claims = await getSessionClaims();

  if (claims) {
    redirect(next);
  }

  const notice = params.mensaje ? NOTICES[params.mensaje] : undefined;
  const errorNotice =
    params.error === "enlace-invalido"
      ? "El enlace de acceso no es válido o expiró. Solicita uno nuevo."
      : params.error === "auth"
        ? "No fue posible verificar tu sesión. Intenta ingresar de nuevo."
        : undefined;

  return (
    <AuthCard
      title="Iniciar sesión"
      description="Ingresa con la cuenta que te asignó el administrador de tu local."
      footer={
        <p>
          Las cuentas las crea un administrador. No existe registro público ni
          portal de clientes en esta versión.
        </p>
      }
    >
      {errorNotice ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface mb-4"
        >
          <AlertTitle>No pudimos continuar</AlertTitle>
          <AlertDescription>{errorNotice}</AlertDescription>
        </Alert>
      ) : null}

      <LoginForm next={next} notice={notice} />
    </AuthCard>
  );
}
