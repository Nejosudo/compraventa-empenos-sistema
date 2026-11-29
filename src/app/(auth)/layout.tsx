import { Brand } from "@/components/brand";

const PILLARS = [
  "Cada local aislado; cada movimiento auditado.",
  "Cálculos financieros en PostgreSQL, no en el navegador.",
  "Permisos verificados en servidor, documentos inmutables.",
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_540px]">
      <aside className="bg-primary-50 relative hidden flex-col justify-between overflow-hidden p-10 lg:flex">
        <div
          aria-hidden="true"
          className="bg-primary-100 pointer-events-none absolute -top-32 -right-24 size-96 rounded-full blur-3xl"
        />
        <div
          aria-hidden="true"
          className="bg-savings-surface pointer-events-none absolute -bottom-40 -left-20 size-80 rounded-full blur-3xl"
        />

        <Brand className="relative" />

        <div className="relative max-w-md space-y-6">
          <h1 className="text-3xl font-semibold tracking-tight text-balance">
            Operación clara, decisiones con respaldo.
          </h1>
          <p className="text-text-secondary text-sm leading-relaxed">
            Compraventa, empeños, financiamiento y ahorro programado en un solo
            lugar, con trazabilidad completa y control por local.
          </p>
          <ul className="text-text-secondary space-y-2.5 text-sm">
            {PILLARS.map((pillar) => (
              <li key={pillar} className="flex gap-2.5">
                <span
                  aria-hidden="true"
                  className="bg-primary-500 mt-1.5 size-1.5 shrink-0 rounded-full"
                />
                {pillar}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-text-muted relative text-xs">
          c. 2026 Compraventa Sistema · Documentación en /Documentation
        </p>
      </aside>

      <main className="flex flex-col items-center justify-center px-6 py-10">
        <div className="mb-8 w-full max-w-sm lg:hidden">
          <Brand />
        </div>
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
