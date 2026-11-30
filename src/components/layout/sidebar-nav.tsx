"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { navigationForRole } from "@/components/layout/navigation";
import type { Rol } from "@/types/domain";

export function SidebarNav({
  rol,
  onNavigate,
}: {
  rol: Rol | null;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const groups = navigationForRole(rol);

  return (
    <nav aria-label="Menú principal" className="space-y-5">
      {groups.map((group) => (
        <div key={group.label} className="space-y-1">
          <p className="text-text-muted px-2.5 text-[11px] font-medium tracking-wide uppercase">
            {group.label}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors",
                      "focus-visible:ring-ring outline-none focus-visible:ring-2",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                        : "text-text-secondary hover:bg-surface-2 hover:text-foreground",
                    )}
                  >
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="bg-primary-600 absolute inset-y-1.5 -left-2.5 w-[3px] rounded-full"
                      />
                    ) : null}
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
