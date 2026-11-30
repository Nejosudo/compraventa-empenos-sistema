import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { MfaBadge, RolBadge } from "@/components/badges";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChangePasswordForm } from "@/features/auth/components/change-password-form";
import { ProfileForm } from "@/features/perfil/components/profile-form";
import { requireProfile } from "@/lib/auth/guards";
import { getLocalesMap } from "@/lib/queries/locales";
import { ROLE_LABELS } from "@/types/domain";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mi perfil" };

export default async function PerfilPage() {
  const ctx = await requireProfile();
  const localesMap = await getLocalesMap();
  const localName = ctx.profile.local_id
    ? (localesMap[ctx.profile.local_id] ?? "Local")
    : "Global";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mi perfil"
        description="Tus datos, seguridad y acceso."
      />

      <div className="flex flex-wrap items-center gap-2">
        <RolBadge rol={ctx.profile.rol} />
        <MfaBadge habilitado={ctx.profile.mfa_habilitado} />
        <span className="text-text-muted text-xs">{localName}</span>
        {ctx.profile.rol ? (
          <span className="text-text-muted text-xs">
            · {ROLE_LABELS[ctx.profile.rol]}
          </span>
        ) : null}
      </div>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Datos personales</CardTitle>
          <CardDescription>
            Tu nombre y contacto. El rol y el local solo los cambia un
            administrador.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm perfil={ctx.profile} />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Contraseña</CardTitle>
            <CardDescription>
              Cambia tu clave cuando lo necesites.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm />
          </CardContent>
        </Card>

        <Card className="ring-border">
          <CardHeader>
            <CardTitle>Verificación en dos pasos</CardTitle>
            <CardDescription>
              Protege tu cuenta con una aplicación autenticadora.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <MfaBadge habilitado={ctx.profile.mfa_habilitado} />
            <p className="text-text-secondary text-sm">
              {ctx.profile.mfa_habilitado
                ? "Tu cuenta tiene MFA activo. Si necesitas cambiar el dispositivo, un administrador debe resetearlo."
                : "Aún no tienes un segundo factor configurado."}
            </p>
            <Button asChild variant="outline" className="h-10">
              <Link href="/mfa">
                {ctx.profile.mfa_habilitado
                  ? "Ver estado de MFA"
                  : "Configurar MFA"}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
