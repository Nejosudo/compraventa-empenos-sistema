import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Topbar } from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { logoutAction } from "@/features/auth/actions";
import { requireSessionClaims, toAppClaims } from "@/lib/auth";
import { getCurrentProfile } from "@/lib/auth/profile";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = toAppClaims(await requireSessionClaims());
  const profile = await getCurrentProfile();

  if (!profile) {
    return (
      <div className="bg-background flex min-h-dvh items-center justify-center p-6">
        <Card className="ring-border w-full max-w-md">
          <CardHeader>
            <CardTitle>Cuenta sin perfil</CardTitle>
            <CardDescription>
              Tu sesión es válida, pero no tiene un perfil asociado. Un
              administrador debe crear el perfil y el custom access token hook
              debe estar activo.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" className="h-10 w-full">
                Cerrar sesión
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!profile.activo) {
    return (
      <div className="bg-background flex min-h-dvh items-center justify-center p-6">
        <Card className="ring-border w-full max-w-md">
          <CardHeader>
            <CardTitle>Cuenta inactiva</CardTitle>
            <CardDescription>
              Tu cuenta fue desactivada por un administrador. Si necesitas
              acceso, contacta al administrador de tu local.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" className="h-10 w-full">
                Cerrar sesión
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (profile.debe_cambiar_password) {
    redirect("/cambiar-password");
  }

  const requiereMfa =
    profile.rol === "administrador" || profile.rol === "superadmin";

  if (requiereMfa && user.aal !== "aal2") {
    redirect("/mfa");
  }

  const effectiveUser = {
    ...user,
    rol: profile.rol,
    email: profile.email,
  };

  return (
    <div className="flex min-h-dvh">
      <AppSidebar rol={profile.rol} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar user={effectiveUser} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 lg:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
