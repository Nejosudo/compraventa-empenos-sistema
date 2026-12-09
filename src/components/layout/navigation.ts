import {
  ArrowDownUp,
  Banknote,
  BarChart3,
  Bell,
  Boxes,
  CalendarClock,
  ClipboardList,
  FileText,
  HandCoins,
  History,
  Landmark,
  LayoutDashboard,
  PenLine,
  PiggyBank,
  ReceiptText,
  Settings2,
  ShieldCheck,
  ShoppingCart,
  Tags,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { Rol } from "@/types/domain";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: Rol[];
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

const ALL_ROLES: Rol[] = [
  "superadmin",
  "administrador",
  "colaborador",
  "auditor",
];

/**
 * Menú principal (Documentation/04-diseno-ui-ux.md §6).
 * Solo se muestran módulos terminados y permitidos para el rol. Un módulo
 * incompleto no se publica: no hay opciones grises ni botones muertos.
 */
export const navigation: NavGroup[] = [
  {
    label: "Inicio",
    items: [
      {
        href: "/dashboard",
        label: "Panel",
        icon: LayoutDashboard,
        roles: ALL_ROLES,
      },
      {
        href: "/superadmin",
        label: "Panel global",
        icon: ShieldCheck,
        roles: ["superadmin"],
      },
    ],
  },
  {
    label: "Operación",
    items: [
      {
        href: "/clientes",
        label: "Clientes",
        icon: Users,
        roles: ["administrador", "colaborador"],
      },
      {
        href: "/inventario",
        label: "Inventario",
        icon: Boxes,
        roles: ["administrador", "colaborador"],
      },
      {
        href: "/reservas",
        label: "Reservas",
        icon: CalendarClock,
        roles: ["administrador", "colaborador"],
      },
      {
        href: "/empenos",
        label: "Empeños",
        icon: Landmark,
        roles: ["administrador", "colaborador"],
      },
      {
        href: "/financiamientos",
        label: "Financiamientos",
        icon: Banknote,
        roles: ["administrador", "colaborador"],
      },
      {
        href: "/ahorros",
        label: "Ahorros",
        icon: PiggyBank,
        roles: ["administrador", "colaborador"],
      },
      {
        href: "/contratos",
        label: "Contratos",
        icon: FileText,
        roles: ["administrador", "colaborador"],
      },
      {
        href: "/facturas",
        label: "Facturas",
        icon: ReceiptText,
        roles: ["administrador", "colaborador"],
      },
      {
        href: "/caja",
        label: "Caja",
        icon: Wallet,
        roles: ["administrador", "colaborador"],
      },
      {
        href: "/compras",
        label: "Compras",
        icon: ShoppingCart,
        roles: ["administrador", "colaborador"],
      },
      {
        href: "/ventas",
        label: "Ventas",
        icon: ReceiptText,
        roles: ["administrador", "colaborador"],
      },
    ],
  },
  {
    label: "Administración",
    items: [
      {
        href: "/inventario/categorias",
        label: "Categorías",
        icon: Tags,
        roles: ["administrador"],
      },
      {
        href: "/reportes",
        label: "Reportes",
        icon: BarChart3,
        roles: ["administrador"],
      },
      {
        href: "/trazabilidad",
        label: "Trazabilidad",
        icon: History,
        roles: ["administrador", "colaborador"],
      },
      {
        href: "/importar-exportar",
        label: "Importar/Exportar",
        icon: ArrowDownUp,
        roles: ["superadmin", "administrador"],
      },
      {
        href: "/nomina",
        label: "Nómina",
        icon: HandCoins,
        roles: ["administrador"],
      },
      {
        href: "/usuarios",
        label: "Usuarios",
        icon: Users,
        roles: ["superadmin", "administrador"],
      },
      {
        href: "/configuracion",
        label: "Configuración",
        icon: Settings2,
        roles: ["administrador"],
      },
      {
        href: "/configuracion/plantillas",
        label: "Plantillas",
        icon: PenLine,
        roles: ["superadmin", "administrador"],
      },
      {
        href: "/auditoria",
        label: "Auditoría",
        icon: ShieldCheck,
        roles: ["superadmin", "administrador", "auditor"],
      },
    ],
  },
  {
    label: "Plataforma",
    items: [
      {
        href: "/superadmin/locales",
        label: "Locales",
        icon: ClipboardList,
        roles: ["superadmin"],
      },
    ],
  },
  {
    label: "Cuenta",
    items: [
      {
        href: "/notificaciones",
        label: "Notificaciones",
        icon: Bell,
        roles: ["administrador", "colaborador"],
      },
      {
        href: "/perfil",
        label: "Mi perfil",
        icon: UserRound,
        roles: ALL_ROLES,
      },
    ],
  },
];

export function navigationForRole(rol: Rol | null): NavGroup[] {
  if (!rol) {
    return [];
  }

  return navigation
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.roles.includes(rol)),
    }))
    .filter((group) => group.items.length > 0);
}
