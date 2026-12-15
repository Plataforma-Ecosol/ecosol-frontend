import { expect, test, type Page } from "@playwright/test";

import { entrarNoAdmin, evidencia, preencherSlug, salvar, slugUnico } from "./apoio";

const DIA = "20/12/2030";

/** Evento com início às 14:00 e fim na hora pedida, no mesmo dia. */
async function preencherEvento(page: Page, slug: string, horaDoFim: string) {
  await page.locator("#id_titulo").fill(slug);
  await preencherSlug(page, slug);
  await page.locator("#id_data_inicio_0").fill(DIA);
  await page.locator("#id_data_inicio_1").fill("14:00");
  await page.locator("#id_data_fim_0").fill(DIA);
  await page.locator("#id_data_fim_1").fill(horaDoFim);
}

test.describe("HU15 - Cadastrar evento", () => {
  test.beforeEach(async ({ page }) => {
    await entrarNoAdmin(page);
    await page.goto("/admin/rede/evento/add/");
  });

  test("CT04 - evento válido aparece na agenda pública", async ({ page }, teste) => {
    const slug = slugUnico("evento-valido");
    await preencherEvento(page, slug, "18:00");
    await salvar(page);
    await expect(page.getByText("foi adicionado com sucesso")).toBeVisible();

    // A busca pelo título único evita a resposta em cache da agenda (60 s).
    await page.goto(`/eventos?q=${slug}`);
    await expect(page.getByRole("heading", { name: slug })).toBeVisible();
    await evidencia(page, teste, "CT04");
  });

  test("CT05 - aceita fim igual ao início", async ({ page }, teste) => {
    await preencherEvento(page, slugUnico("fim-igual"), "14:00");
    await salvar(page);

    await expect(page.getByText("foi adicionado com sucesso")).toBeVisible();
    await evidencia(page, teste, "CT05");
  });

  test("CT06 - recusa fim um minuto antes do início", async ({ page }, teste) => {
    const slug = slugUnico("fim-antes");
    await preencherEvento(page, slug, "13:59");
    await salvar(page);

    await expect(page.getByText("Por favor corrija o erro abaixo.")).toBeVisible();
    await evidencia(page, teste, "CT06");
    // `soft`: confere também se nada foi gravado, mesmo que a mensagem falhe.
    await expect.soft(page.getByText(/não pode ser anterior ao início/i)).toBeVisible();
    await page.goto(`/admin/rede/evento/?q=${slug}`);
    await expect(page.getByRole("link", { name: slug })).toHaveCount(0);
  });
});
