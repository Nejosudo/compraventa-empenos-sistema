import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Source_Serif_4 } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "Compraventa Sistema",
  title: {
    default: "Compraventa Sistema",
    template: "%s · Compraventa Sistema",
  },
  description:
    "Sistema de gestión multi-local para compraventa, empeños, financiamiento y ahorro programado.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#f6f9fe",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-CO"
      className={`${inter.variable} ${jetbrainsMono.variable} ${sourceSerif.variable} h-full`}
    >
      {/* Las extensiones del navegador agregan atributos al body; no son parte
          del HTML del servidor. Evita el warning de hidratación. */}
      <body className="flex min-h-dvh flex-col" suppressHydrationWarning>
        <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
