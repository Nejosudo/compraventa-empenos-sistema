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

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = toAppClaims(await requireSessionClaims());

  if (!user.activo) {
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

  return (
    <div className="flex min-h-dvh">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar user={user} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 lg:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
