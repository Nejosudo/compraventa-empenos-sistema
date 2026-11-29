import { Database, KeyRound, TerminalSquare } from "lucide-react";

/**
 * Se muestra cuando faltan las variables públicas de Supabase. Permite que el
 * proyecto arranque sin .env.local, con instrucciones claras en vez de un error
 * 500.
 */
export function SetupNotice() {
  return (
    <div className="space-y-4 text-sm">
      <div className="border-warning-border bg-warning-surface text-warning rounded-xl border p-4">
        <p className="font-semibold">Configuración pendiente</p>
        <p className="mt-1 text-sm">
          El sistema necesita conectarse a un proyecto de Supabase antes de
          permitir el ingreso.
        </p>
      </div>

      <ol className="space-y-3">
        <li className="flex gap-3">
          <span className="bg-primary-100 text-primary-700 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
            1
          </span>
          <div>
            <p className="font-medium">Crea el archivo de entorno</p>
            <p className="text-text-secondary mt-0.5">
              Copia{" "}
              <code className="bg-surface-2 rounded px-1">.env.example</code> a{" "}
              <code className="bg-surface-2 rounded px-1">.env.local</code>.
            </p>
          </div>
        </li>
        <li className="flex gap-3">
          <span className="bg-primary-100 text-primary-700 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
            2
          </span>
          <div>
            <p className="flex items-center gap-1.5 font-medium">
              <Database className="size-3.5" aria-hidden="true" />
              Completa los datos del proyecto
            </p>
            <p className="text-text-secondary mt-0.5">
              <code className="bg-surface-2 rounded px-1">
                NEXT_PUBLIC_SUPABASE_URL
              </code>{" "}
              y{" "}
              <code className="bg-surface-2 rounded px-1">
                NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
              </code>
              .
            </p>
          </div>
        </li>
        <li className="flex gap-3">
          <span className="bg-primary-100 text-primary-700 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
            3
          </span>
          <div>
            <p className="flex items-center gap-1.5 font-medium">
              <TerminalSquare className="size-3.5" aria-hidden="true" />
              Reinicia el servidor
            </p>
            <p className="text-text-secondary mt-0.5">
              Detén <code className="bg-surface-2 rounded px-1">pnpm dev</code>{" "}
              y vuelve a iniciarlo para cargar las variables.
            </p>
          </div>
        </li>
      </ol>

      <div className="border-border bg-surface-2 text-text-secondary flex items-start gap-2 rounded-lg border p-3 text-xs">
        <KeyRound className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        <p>
          La clave secreta (<code>SUPABASE_SECRET_KEY</code>) solo se usa en el
          servidor. Nunca debe llevar el prefijo <code>NEXT_PUBLIC_</code>.
        </p>
      </div>
    </div>
  );
}
