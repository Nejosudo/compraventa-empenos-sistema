"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updatePasswordAction } from "@/features/auth/actions";
import { initialFormState } from "@/features/auth/types";

export function NewPasswordForm() {
  const [state, formAction, pending] = useActionState(
    updatePasswordAction,
    initialFormState,
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos actualizar la contraseña</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="password">Nueva contraseña</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          aria-invalid={Boolean(state.fields?.password) || undefined}
          aria-describedby="password-help"
          className="h-10"
        />
        <p id="password-help" className="text-text-muted text-xs">
          Mínimo 10 caracteres. Usa una combinación que no reutilices en otros
          servicios.
        </p>
        {state.fields?.password ? (
          <p className="text-danger text-xs">{state.fields.password}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirmar contraseña</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={Boolean(state.fields?.confirmPassword) || undefined}
          className="h-10"
        />
        {state.fields?.confirmPassword ? (
          <p className="text-danger text-xs">{state.fields.confirmPassword}</p>
        ) : null}
      </div>

      <Button
        type="submit"
        className="h-10 w-full"
        disabled={pending}
        aria-live="polite"
      >
        {pending ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : null}
        {pending ? "Guardando…" : "Guardar contraseña"}
      </Button>
    </form>
  );
}
