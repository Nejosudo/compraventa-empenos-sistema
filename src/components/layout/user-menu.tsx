"use client";

import { ChevronDown, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logoutAction } from "@/features/auth/actions";
import { ROLE_LABELS, type Rol } from "@/types/domain";

export function UserMenu({
  email,
  rol,
}: {
  email: string | null;
  rol: Rol | null;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const initials = (email ?? "US").slice(0, 2).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="hover:bg-surface-2 focus-visible:ring-ring flex items-center gap-2 rounded-full p-1 pr-2 transition-colors outline-none focus-visible:ring-2"
          aria-label="Menú de usuario"
        >
          <Avatar>
            <AvatarFallback className="bg-primary-100 text-primary-700 text-[11px] font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-44 text-left sm:block">
            <span className="block truncate text-xs font-medium">
              {email ?? "Sin correo"}
            </span>
            <span className="text-text-muted block text-[11px]">
              {rol ? ROLE_LABELS[rol] : "Sin rol asignado"}
            </span>
          </span>
          <ChevronDown
            className="text-text-muted size-3.5"
            aria-hidden="true"
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>
          <span className="text-foreground block truncate text-sm font-medium">
            {email ?? "Sin correo"}
          </span>
          <span className="text-text-muted block text-xs font-normal">
            {rol ? ROLE_LABELS[rol] : "Sin rol asignado"}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Link href="/perfil" className="flex items-center gap-1.5">
            <UserRound aria-hidden="true" />
            Mi perfil
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => formRef.current?.requestSubmit()}
        >
          <LogOut aria-hidden="true" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>

      <form ref={formRef} action={logoutAction} className="hidden" />
    </DropdownMenu>
  );
}
