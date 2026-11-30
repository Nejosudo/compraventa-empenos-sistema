"use client";

import { LoaderCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { markMfaEnabledAction } from "@/features/auth/mfa-actions";
import { createClient } from "@/lib/supabase/client";

type Estado = "cargando" | "enrolar" | "verificar";

const FACTOR_STORAGE_KEY = "compraventa_mfa_factor_id";

export function MfaPanel({
  required,
  mfaHabilitado,
}: {
  required: boolean;
  mfaHabilitado: boolean;
}) {
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>("cargando");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [intentoPendiente, setIntentoPendiente] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      const supabase = createClient();
      const stored =
        typeof window !== "undefined"
          ? window.sessionStorage.getItem(FACTOR_STORAGE_KEY)
          : null;

      const { data, error: listError } = await supabase.auth.mfa.listFactors();

      if (!active) {
        return;
      }

      if (listError) {
        setError("No se pudieron consultar tus factores MFA.");
        setEstado(stored ? "verificar" : "enrolar");
        if (stored) {
          setFactorId(stored);
          setIntentoPendiente(true);
        }
        return;
      }

      const totpFactors =
        data?.totp && data.totp.length > 0
          ? data.totp
          : (data?.all ?? []).filter(
              (factor) => factor.factor_type === "totp",
            );

      const verified = totpFactors.find(
        (factor) => factor.status === "verified",
      );
      const unverified = totpFactors.find(
        (factor) => factor.status === "unverified",
      );

      if (verified) {
        setFactorId(verified.id);
        setEstado("verificar");
        window.sessionStorage.removeItem(FACTOR_STORAGE_KEY);
      } else if (unverified) {
        // El usuario ya escaneó el QR pero la página se recargó antes de
        // verificar. Se conserva el factor para que pueda ingresar el código.
        setFactorId(unverified.id);
        setIntentoPendiente(true);
        setEstado("verificar");
        window.sessionStorage.setItem(FACTOR_STORAGE_KEY, unverified.id);
      } else if (stored) {
        // Si la lista no lo devuelve pero el navegador conserva el intento,
        // se muestra el campo para no perder lo escaneado.
        setFactorId(stored);
        setIntentoPendiente(true);
        setEstado("verificar");
      } else {
        setEstado("enrolar");
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, []);

  async function enrolar() {
    setBusy(true);
    setError(null);

    const supabase = createClient();

    const { data: actuales } = await supabase.auth.mfa.listFactors();

    for (const factor of actuales?.all ?? []) {
      if (factor.status === "unverified") {
        await supabase.auth.mfa.unenroll({ factorId: factor.id });
      }
    }

    const { data, error: enrollError } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "Compraventa Sistema",
    });

    setBusy(false);

    if (enrollError || !data?.totp) {
      setError("No se pudo iniciar el enrolamiento. Intenta de nuevo.");
      return;
    }

    setFactorId(data.id);
    setQr(data.totp.qr_code);
    setSecret(data.totp.secret);
    setIntentoPendiente(true);
    setEstado("verificar");
    window.sessionStorage.setItem(FACTOR_STORAGE_KEY, data.id);
  }

  async function descartarIntento() {
    if (!factorId) {
      setEstado("enrolar");
      return;
    }

    setBusy(true);
    setError(null);

    const supabase = createClient();
    const { error: unenrollError } = await supabase.auth.mfa.unenroll({
      factorId,
    });

    setBusy(false);

    if (unenrollError) {
      setError("No se pudo descartar el intento. Intenta de nuevo.");
      return;
    }

    setFactorId(null);
    setQr(null);
    setSecret(null);
    setCode("");
    setIntentoPendiente(false);
    setEstado("enrolar");
    window.sessionStorage.removeItem(FACTOR_STORAGE_KEY);
  }

  async function verificar(event: React.FormEvent) {
    event.preventDefault();

    if (!factorId || code.trim().length < 6) {
      setError("Ingresa el código de 6 dígitos de tu aplicación.");
      return;
    }

    setBusy(true);
    setError(null);

    const supabase = createClient();
    const { data: challenge, error: challengeError } =
      await supabase.auth.mfa.challenge({ factorId });

    if (challengeError || !challenge) {
      setBusy(false);
      setError("No se pudo generar el desafío MFA. Intenta de nuevo.");
      return;
    }

    const { error: verifyError } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code: code.trim(),
    });

    if (verifyError) {
      setBusy(false);
      setError(
        "Código incorrecto o expirado. Verifica la hora del dispositivo.",
      );
      return;
    }

    const result = await markMfaEnabledAction(true);
    setBusy(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    window.sessionStorage.removeItem(FACTOR_STORAGE_KEY);
    router.replace("/dashboard");
    router.refresh();
  }

  if (estado === "cargando") {
    return (
      <div className="text-text-secondary flex items-center gap-2 text-sm">
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        Verificando factores…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos continuar</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {qr || secret ? (
        <div className="space-y-4">
          <div className="border-info-border bg-info-surface text-info flex gap-3 rounded-lg border p-3 text-sm">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <p>
              Escanea el QR con Google Authenticator, Authy o 1Password. Si no
              puedes escanearlo, usa el secreto manual.
            </p>
          </div>

          {qr ? (
            <div className="border-border flex justify-center rounded-xl border bg-white p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qr}
                alt="Código QR para configurar MFA"
                className="size-48"
              />
            </div>
          ) : null}

          {secret ? (
            <div className="space-y-1">
              <p className="text-text-muted text-xs">Secreto manual</p>
              <code className="bg-surface-2 block rounded-lg p-2 font-mono text-xs break-all">
                {secret}
              </code>
              <p className="text-text-muted text-xs">
                En Google Authenticator elige “Introducir clave de
                configuración” y pega este secreto.
              </p>
            </div>
          ) : null}
        </div>
      ) : estado === "enrolar" ? (
        <div className="space-y-4">
          <div className="border-info-border bg-info-surface text-info flex gap-3 rounded-lg border p-3 text-sm">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <p>
              Usa Google Authenticator, Authy o 1Password. Al continuar verás el
              QR y el secreto manual.
            </p>
          </div>

          <Button
            type="button"
            className="h-10 w-full"
            onClick={enrolar}
            disabled={busy}
          >
            {busy ? "Preparando…" : "Configurar MFA"}
          </Button>
        </div>
      ) : null}

      {estado === "verificar" ? (
        <form onSubmit={verificar} className="space-y-4">
          <p className="text-text-secondary text-sm">
            {qr
              ? "Escanea el QR o usa el secreto y escribe el código de 6 dígitos que muestra la app."
              : "Abre tu aplicación autenticadora y escribe el código de 6 dígitos."}
          </p>
          <div className="space-y-2">
            <Label htmlFor="mfa-code">Código de verificación</Label>
            <Input
              id="mfa-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, ""))
              }
              placeholder="000000"
              className="h-10 text-center font-mono text-lg tracking-[0.4em]"
              autoFocus
            />
          </div>

          <Button type="submit" className="h-10 w-full" disabled={busy}>
            {busy ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : null}
            {busy ? "Verificando…" : "Verificar y continuar"}
          </Button>

          {intentoPendiente && !qr ? (
            <div className="space-y-2 border-t border-border pt-3">
              <p className="text-xs text-text-muted">
                Si ya escaneaste el código, usa el de tu aplicación. Si no, puedes
                descartar este intento y generar un QR nuevo.
              </p>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={descartarIntento}
                disabled={busy}
              >
                Generar un QR nuevo
              </Button>
            </div>
          ) : null}
        </form>
      ) : null}

      {!required && !mfaHabilitado ? (
        <p className="text-text-muted text-center text-xs">
          <Link href="/dashboard" className="underline underline-offset-4">
            Omitir por ahora
          </Link>
        </p>
      ) : null}
    </div>
  );
}
