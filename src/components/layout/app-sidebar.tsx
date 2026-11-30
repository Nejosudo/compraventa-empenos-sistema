import { Brand } from "@/components/brand";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import type { Rol } from "@/types/domain";

export function AppSidebar({ rol }: { rol: Rol | null }) {
  return (
    <aside className="border-border bg-sidebar sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col border-r px-3 py-4 lg:flex">
      <div className="px-2.5">
        <Brand />
      </div>

      <div className="mt-6 flex-1 overflow-y-auto">
        <SidebarNav rol={rol} />
      </div>

      <div className="border-border bg-surface-2 text-text-muted mt-4 rounded-lg border p-3 text-[11px] leading-relaxed">
        <p className="text-text-secondary font-medium">Fundación F1</p>
        <p>Compraventa Sistema v0.1.0</p>
      </div>
    </aside>
  );
}
