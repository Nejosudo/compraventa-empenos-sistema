import { GlobalSearch } from "@/components/layout/global-search";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NotificacionesBell } from "@/components/layout/notificaciones-bell";
import { UserMenu } from "@/components/layout/user-menu";
import type { AppClaims } from "@/types/domain";

export function Topbar({ user }: { user: AppClaims }) {
  const veNotificaciones =
    user.rol === "administrador" || user.rol === "colaborador";
  const veBusqueda = veNotificaciones || user.rol === "superadmin";
  return (
    <header className="border-border bg-background/90 sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b px-4 backdrop-blur-sm lg:px-6">
      <div className="flex items-center gap-2">
        <MobileNav rol={user.rol} />
        <p className="text-text-secondary text-sm font-medium lg:hidden">
          Compraventa Sistema
        </p>
        {veBusqueda ? <GlobalSearch /> : null}
      </div>

      <div className="flex items-center gap-2">
        <span className="border-info-border bg-info-surface text-info hidden rounded-full border px-2.5 py-1 text-[11px] font-medium sm:inline-flex">
          Fundación F1
        </span>
        {veNotificaciones ? <NotificacionesBell /> : null}
        <UserMenu email={user.email} rol={user.rol} />
      </div>
    </header>
  );
}
