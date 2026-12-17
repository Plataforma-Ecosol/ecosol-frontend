import { expect, type Page, type TestInfo } from "@playwright/test";

/** Entra no Admin com a conta da massa de teste (só existe no banco local). */
export async function entrarNoAdmin(page: Page) {
  await page.goto("/admin/");
  await page.locator("#id_username").fill("equipe-e2e");
  await page.locator("#id_password").fill("senha-local-e2e");
  await page.locator("#id_password").press("Enter");
  await expect(page).toHaveURL(/\/admin\/$/);
}

/** Clica em "Salvar". O `exact` evita os outros botões "Salvar e...". */
export async function salvar(page: Page) {
  await page.getByRole("button", { name: "Salvar", exact: true }).click();
}

/** Slug único, com o prefixo que a massa de teste apaga na próxima execução. */
export function slugUnico(nome: string) {
  return `e2e-${nome}-${Date.now()}`;
}

/**
 * Preenche o slug. Ao sair do campo anterior, o Admin gera um slug sozinho;
 * entrar no campo antes de digitar evita que os dois textos se juntem.
 */
export async function preencherSlug(page: Page, slug: string) {
  const campo = page.locator("#id_slug");
  await campo.click();
  await campo.fill(slug);
  await expect(campo).toHaveValue(slug);
}

/** Guarda o print do caso em docs/testes/evidencias e no relatório HTML. */
export async function evidencia(page: Page, teste: TestInfo, caso: string) {
  const path = `docs/testes/evidencias/${caso}.png`;
  await page.screenshot({ path });
  await teste.attach(caso, { path, contentType: "image/png" });
}
