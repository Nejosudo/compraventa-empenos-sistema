import {
  Boxes,
  CircleDollarSign,
  ClipboardList,
  FileSignature,
  HandCoins,
  Landmark,
  LayoutDashboard,
  PiggyBank,
  ReceiptText,
  Settings2,
  ShoppingCart,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  enabled: boolean;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

/**
 * Menú principal (Documentation/04-diseno-ui-ux.md §6).
 * Los módulos se habilitan al completar sus 10 artefactos. Un módulo
 * deshabilitado no se muestra: nunca se dejan opciones grises ni botones
 * muertos.
 */
export const navigation: NavGroup[] = [
  {
    label: "Inicio",
    items: [
      {
        href: "/dashboard",
        label: "Panel",
        icon: LayoutDashboard,
        enabled: true,
      },
    ],
  },
  {
    label: "Operación",
    items: [
      { href: "/clientes", label: "Clientes", icon: Users, enabled: false },
      {
        href: "/inventario",
        label: "Inventario",
        icon: Boxes,
        enabled: false,
      },
      { href: "/empenos", label: "Empeños", icon: HandCoins, enabled: false },
      {
        href: "/financiamientos",
        label: "Financiamientos",
        icon: CircleDollarSign,
        enabled: false,
      },
      {
        href: "/ahorros",
        label: "Ahorro programado",
        icon: PiggyBank,
        enabled: false,
      },
      {
        href: "/compras",
        label: "Compras",
        icon: ShoppingCart,
        enabled: false,
      },
      { href: "/ventas", label: "Ventas", icon: ReceiptText, enabled: false },
      { href: "/caja", label: "Caja", icon: Wallet, enabled: false },
    ],
  },
  {
    label: "Documentos",
    items: [
      {
        href: "/contratos",
        label: "Contratos",
        icon: FileSignature,
        enabled: false,
      },
      {
        href: "/facturas",
        label: "Facturas",
        icon: ClipboardList,
        enabled: false,
      },
    ],
  },
  {
    label: "Administración",
    items: [
      {
        href: "/configuracion/estado",
        label: "Estado del sistema",
        icon: Settings2,
        enabled: true,
      },
    ],
  },
];

export const enabledNavigation: NavGroup[] = navigation
  .map((group) => ({
    ...group,
    items: group.items.filter((item) => item.enabled),
  }))
  .filter((group) => group.items.length > 0);

export const platformIcon = Landmark;
