import Link from "next/link";
import { AuthCard } from "@/features/auth/components/auth-card";
import { RecoveryForm } from "@/features/auth/components/recovery-form";
import { SetupNotice } from "@/features/auth/components/setup-notice";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata = { title: "Recuperar contraseña" };

export default function RecuperarPage() {
  if (!isSupabaseConfigured()) {
    return (
      <AuthCard
        title="Recuperar contraseña"
        description="Primero hay que conectar el proyecto con Supabase."
      >
        <SetupNotice />
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Recuperar contraseña"
      description="Te enviaremos un enlace para definir una nueva contraseña."
      footer={
        <Link
          href="/login"
          className="text-primary-700 font-medium underline-offset-4 hover:underline"
        >
          Volver al ingreso
        </Link>
      }
    >
      <RecoveryForm />
    </AuthCard>
  );
}
