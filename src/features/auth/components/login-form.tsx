"use client";

import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAction } from "@/features/auth/actions";
import { initialFormState } from "@/features/auth/types";

export function LoginForm({ next, notice }: { next: string; notice?: string }) {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialFormState,
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />

      {notice ? (
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>Aviso</AlertTitle>
          <AlertDescription className="text-success">{notice}</AlertDescription>
        </Alert>
      ) : null}

      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos ingresar</AlertTitle>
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

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="password">Contraseña</Label>
          <Link
            href="/recuperar"
            className="text-primary-700 text-xs font-medium underline-offset-4 hover:underline"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            aria-invalid={Boolean(state.fields?.password) || undefined}
            aria-describedby={
              state.fields?.password ? "password-error" : undefined
            }
            className="h-10 pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="text-text-muted hover:text-foreground focus-visible:ring-ring absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg transition-colors focus-visible:ring-2 focus-visible:outline-none"
            aria-label={
              showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {state.fields?.password ? (
          <p id="password-error" className="text-danger text-xs">
            {state.fields.password}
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
        {pending ? "Verificando…" : "Ingresar"}
      </Button>
    </form>
  );
}
