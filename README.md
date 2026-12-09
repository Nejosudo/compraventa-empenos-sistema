# Compraventa Sistema

Aplicación web multi-local para compraventa, empeños, financiamiento y ahorro
programado. Reemplaza el sistema de escritorio anterior con Next.js + React +
Supabase.


## Estado

**Fase actual:** F5 cerrada y F6 en curso (specs 014, 015, 016 y 017 implementados; falta UAT del ZIP total con superadministrador).

Ya está listo:

- Next.js 16 (App Router) + React 19 + TypeScript estricto.
- Tailwind CSS 4 + shadcn/ui (Radix) con los tokens de
  `Documentation/04-diseno-ui-ux.md`.
- Utilidades de Supabase para navegador, servidor y service role.
- Proxy de sesión (`src/proxy.ts`) con renovación de tokens y protección de
  rutas.
- Login, recuperación y cambio de contraseña con Supabase Auth.
- Shell de la aplicación: sidebar, topbar, menú por permisos y estados vacíos.
- Página de estado del sistema con comprobaciones reales.
- Vitest configurado con pruebas de dinero, fechas, redirecciones y esquemas.
- **Fundación de datos F1 aplicada y verificada en Supabase (2026-11-30):**
  locales, perfiles, roles, RLS, auditoría particionada, consecutivos,
  idempotencia, RPC de administración, hook de claims, bootstrap y seeds en
  `.supabase_sql/`.
- Tests pgTAP de 40 archivos (687 aserciones) en verde.
- **UI de administración (spec 002):** locales, usuarios con clave temporal,
  configuración, perfil, MFA TOTP obligatorio y auditoría.
- **Storage privado (spec 003):** buckets privados, documentos con hash,
  subida firmada, compresión de imágenes, DOCX y descarga de 60 s en pestaña
  nueva.
- **Operación base (spec 004):** clientes con contactos, notas y autorización;
  inventario con categorías, artículos, vehículos, fotos, kárdex, ajustes y
  precios; checklists con conteo, diferencias y acta.
- **Caja, compras y ventas (spec 005):** apertura y cierre de caja, gastos,
  compras con artículo nuevo o vinculado a carga inicial, inversiones y costo,
  ventas de contado con pagos, factura interna, entrega con acta y anulación no
  entregada.
- **Pagos y reservas (spec 006):** comprobante y verificación de pagos no
  efectivos, entrega bloqueada hasta verificar, reservas con abono, prórroga,
  vencimiento, políticas de abono y conversión a venta.
- **Reportes, dashboard y nómina (spec 007):** panel operativo por rol, reporte
  por período con utilidad/flujo, trabajadores y pagos de nómina con caja.
- **Empeños (spec 008):** planes versionados, garantía, contrato básico,
  desembolso, intereses y mora, pagos, renovación, rescate, recuperación,
  adjudicación y anulación.
- **Financiamiento (spec 009):** planes con tasa EA, simulador, venta financiada
  con cuota inicial, tabla francesa, pagos, mora, cartera/aging, pago anticipado,
  contrato, paz y salvo y anulación.
- **Ahorro programado (spec 010):** planes con meta y calendario, aportes con
  caja y recibo, interés opcional, retiros con penalidad, cancelación/anulación,
  capacidad de compra y conversión a contado o financiamiento sin doble caja.
- **Contratos y documentos (spec 011):** plantillas versionadas con revisión
  legal, snapshot por operación, PDF oficial con React-PDF, hash, storage
  privado, descarga firmada, impresión auditada, evidencia y anulación.
- **Facturas y recibos (spec 012):** facturas `FV-AAAA-######` y recibos
  `RC-AAAA-######`, snapshot, PDF, storage privado, hash, descarga firmada,
  impresión/copia auditada, anulación sincronizada con pagos y regularización
  de facturas históricas.
- **Devoluciones de ventas entregadas (spec 013):** `DV-AAAA-######`, recepción
  e inspección, reverso de pagos y caja, anulación de factura, inventario y acta
  imprimible, con bloqueos por financiamiento, ahorro, pagos pendientes o caja
  cerrada.
- **Panel y reportes consolidados (spec 014):** panel del administrador con
  variación mensual, cartera y mora; panel global del superadministrador;
  reportes de operación, cartera e inventario; exportación CSV/PDF con hash,
  storage privado, enlace firmado, historial e idempotencia auditada.
- **Trazabilidad y control (spec 015):** timeline por entidad sobre la
  auditoría, corrección auditada de fechas de ventas, compras, gastos y nómina
  con previsualización de impacto, y escaneo manual de inconsistencias con
  resolución justificada.
- **Notificaciones internas (spec 016):** campana con contador, bandeja con
  filtros, lectura y archivo, preferencias por usuario y recordatorios manuales
  de empeños, cuotas y traspasos. Sin canales externos.
- **Búsqueda e importación/exportación (spec 017):** buscador global con
  índices trigram, importación CSV de clientes y artículos con inventario
  inicial, exportación por módulo y respaldo ZIP total con manifiesto y hashes.
- Roles y permisos en servidor; admin/superadmin requieren `aal2`.
- 145 tests unitarios y 6 E2E de humo con Playwright.

**F1, F2, F3, F4 y F5 cerradas** (UAT de empeños, financiamiento, ahorro,
contratos, facturas, recibos y devoluciones de ventas entregadas). **F6
implementado:** specs 014–017; queda la UAT del respaldo ZIP total con un
superadministrador y la migración histórica de operaciones (F7).
Las plantillas de compra, ahorro y actas quedan diferidas por decisión D-021.
Cuando el proyecto supere ~70 %, se hará una revisión de pulido
visual/frontend usando `find-skills` para encontrar skills de diseño
verificadas.

## Requisitos

- Node.js 24+
- pnpm 11+
- Un proyecto de Supabase (para login y datos)

## Puesta en marcha

```bash
pnpm install
cp .env.example .env.local
# completa NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
pnpm dev
```

Abre <http://localhost:3000>. Sin variables de entorno, la pantalla de login
muestra las instrucciones de configuración en lugar de fallar.

### Variables de entorno

| Variable                               | Ámbito        | Uso                                   |
| -------------------------------------- | ------------- | ------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Público       | URL del proyecto Supabase             |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Público       | Clave publicable (`sb_publishable_…`) |
| `SUPABASE_SECRET_KEY`                  | Solo servidor | Jobs y tareas administrativas         |
| `SUPABASE_DB_URL`                      | Solo local    | Generar `types/database.ts`           |
| `NEXT_PUBLIC_SITE_URL`                 | Público       | Enlaces de recuperación de contraseña |
| `NEXT_PUBLIC_APP_NAME`                 | Público       | Nombre visible                        |

La clave secreta **nunca** lleva prefijo `NEXT_PUBLIC_`.

## Comandos

| Comando           | Qué hace                        |
| ----------------- | ------------------------------- |
| `pnpm dev`        | Servidor de desarrollo          |
| `pnpm build`      | Build de producción             |
| `pnpm start`      | Servidor de producción          |
| `pnpm lint`       | ESLint                          |
| `pnpm typecheck`  | TypeScript sin emitir           |
| `pnpm test`       | Vitest (una corrida)            |
| `pnpm test:watch` | Vitest en modo watch            |
| `pnpm test:e2e`   | Playwright (requiere navegador) |
| `pnpm check`      | Lint + tipos + pruebas          |
| `pnpm db:types`   | Regenera los tipos de Supabase  |

## Estructura

```text
src/
├── app/                    # Rutas (auth), (app), auth/callback, api/salud
├── components/
│   ├── layout/             # shell, sidebar, topbar, navegación
│   └── ui/                 # shadcn/ui
├── features/
│   ├── auth/               # acciones, esquemas y formularios
│   └── foundation/         # estado real de la fundación
├── lib/
│   ├── supabase/           # client, server, admin, proxy
│   ├── auth.ts             # verificación de sesión y claims
│   ├── dates.ts            # America/Bogota
│   ├── money.ts            # Decimal + COP
│   └── errors.ts           # modelo de errores
├── types/                  # dominio y tipos generados
└── proxy.ts                # sesión y protección de rutas
.supabase_sql/              # SQL local (ignorado por git)
Documentation/              # requisitos, modelo, plan y memoria (local)
```

Reglas de capas: `features/*` no importa de otra feature; `lib/supabase/server.ts`,
`lib/supabase/admin.ts` y `features/**/queries.ts` son `server-only`.

## Skills del agente

Instaladas localmente en `.agents/skills/` y registradas en `skills-lock.json`.
Ambas rutas están ignoradas por git: no se versionan.

- `vercel-react-best-practices` — React/Next.js.
- `supabase` — productos, auth, RLS, storage y CLI de Supabase.
- `supabase-postgres-best-practices` — SQL, esquema, índices y RLS.
- `find-skills` — descubrir e instalar skills nuevas.

Consulta `Documentation/memoria.md` (local) para saber cuándo usar cada una y
cuándo aplicar Spec-Driven Development.
