import { expect, test, type Page } from "@playwright/test";

import { evidencia } from "./apoio";

/** Abre o painel de filtros, marca a categoria, escolhe o bairro e aplica. */
async function filtrar(page: Page, categoria: string, bairro: string) {
  await page.goto("/coletivos");
  await page.getByRole("button", { name: "Filtros" }).click();
  const painel = page.getByRole("dialog", { name: "Filtros" });
  await painel.getByLabel(categoria).check();
  await painel.getByLabel("Bairro").selectOption(bairro);
  await painel.getByRole("button", { name: "Ver resultados" }).click();
  await expect(page).toHaveURL(/categoria=\d+&bairro=/);
}

test.describe("HU04 - Filtrar coletivos", () => {
  test("CT07 - categoria e bairro com resultado", async ({ page }, teste) => {
    await filtrar(page, "Teste Alimentação", "Teste Fonseca");

    await expect(page.getByText("1 coletivo.", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Teste Pão da Terra" })).toBeVisible();
    await evidencia(page, teste, "CT07");
  });

  test("CT08 - categoria e bairro sem resultado", async ({ page }, teste) => {
    await filtrar(page, "Teste Artesanato", "Teste Icaraí");

    await expect(page.getByText("Nenhum coletivo encontrado.")).toBeVisible();
    await evidencia(page, teste, "CT08");
  });

  test("CT09 - categoria que não existe", async ({ page }, teste) => {
    const resposta = await page.goto("/coletivos?categoria=999999");

    expect(resposta?.status()).toBe(200);
    await expect(page.getByText("Nenhum coletivo encontrado.")).toBeVisible();
    await evidencia(page, teste, "CT09");
  });
});
