import { expect, test } from "@playwright/test";

test("health check responde", async ({ request }) => {
  const response = await request.get("/api/salud");

  expect(response.ok()).toBeTruthy();

  const body = await response.json();
  expect(body.ok).toBe(true);
  expect(body.service).toBe("compraventa-sistema");
});

test("la raíz redirige al login sin sesión", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByText("Iniciar sesión", { exact: true })).toBeVisible();
});

test("una ruta privada redirige al login sin sesión", async ({ page }) => {
  await page.goto("/dashboard");

  await expect(page).toHaveURL(/\/login/);
});

test("la página de login muestra el formulario", async ({ page }) => {
  await page.goto("/login");

  await expect(page.getByLabel("Correo electrónico")).toBeVisible();
  await expect(page.getByLabel("Contraseña", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Ingresar" })).toBeVisible();
});

test("las rutas de clientes e inventario redirigen al login sin sesión", async ({
  page,
}) => {
  await page.goto("/clientes");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/inventario");
  await expect(page).toHaveURL(/\/login/);
});

test("las rutas de caja, compras y ventas redirigen al login sin sesión", async ({
  page,
}) => {
  await page.goto("/caja");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/compras");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/ventas");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/reservas");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/empenos");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/financiamientos");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/financiamientos/simulador");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/ahorros");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/ahorros/nuevo");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/contratos");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/facturas");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/configuracion/plantillas");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/reportes");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/nomina");
  await expect(page).toHaveURL(/\/login/);
});
