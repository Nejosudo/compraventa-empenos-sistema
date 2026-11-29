"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordResetAction } from "@/features/auth/actions";
import { initialFormState } from "@/features/auth/types";

export function RecoveryForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordResetAction,
    initialFormState,
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.status === "success" && state.message ? (
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>Revisa tu correo</AlertTitle>
          <AlertDescription className="text-success">
            {state.message}
          </AlertDescription>
        </Alert>
      ) : null}

      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos enviar el enlace</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="email">Correo electrónico</Label>
        <Input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoFocus
          required
          placeholder="nombre@local.com"
          aria-invalid={Boolean(state.fields?.email) || undefined}
          aria-describedby={state.fields?.email ? "email-error" : undefined}
          className="h-10"
        />
        {state.fields?.email ? (
          <p id="email-error" className="text-danger text-xs">
            {state.fields.email}
          </p>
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
        {pending ? "Enviando…" : "Enviar enlace de recuperación"}
      </Button>
    </form>
  );
}
