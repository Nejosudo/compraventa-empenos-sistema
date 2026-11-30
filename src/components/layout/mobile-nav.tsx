"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { Brand } from "@/components/brand";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { Rol } from "@/types/domain";

export function MobileNav({ rol }: { rol: Rol | null }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Abrir menú"
        >
          <Menu aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="bg-sidebar w-[280px] p-0">
        <SheetHeader className="border-border border-b px-4 py-4">
          <SheetTitle className="sr-only">Menú principal</SheetTitle>
          <Brand />
        </SheetHeader>
        <div className="overflow-y-auto px-3 py-4">
          <SidebarNav rol={rol} onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
