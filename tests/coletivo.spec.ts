import { expect, test } from "@playwright/test";

import { entrarNoAdmin, evidencia, preencherSlug, salvar, slugUnico } from "./apoio";

const CINCO_MB = 5 * 1024 * 1024;

/** Um PNG válido de 1 pixel, completado com zeros até o tamanho exato. */
function fotoCom(bytes: number) {
  const pixel = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  );
  const buffer = Buffer.concat([pixel, Buffer.alloc(bytes - pixel.length)]);
  return { name: "foto.png", mimeType: "image/png", buffer };
}

test.describe("HU12 - Cadastrar coletivo", () => {
  test.beforeEach(async ({ page }) => {
    await entrarNoAdmin(page);
    await page.goto("/admin/rede/coletivo/add/");
  });

  test("CT01 - aceita foto de exatamente 5 MB", async ({ page }, teste) => {
    const slug = slugUnico("foto-5mb");
    await page.locator("#id_nome").fill(slug);
    await preencherSlug(page, slug);
    await page.locator("#id_foto").setInputFiles(fotoCom(CINCO_MB));
    await salvar(page);

    await expect(page.getByText("foi adicionado com sucesso")).toBeVisible();
    await page.goto(`/admin/rede/coletivo/?q=${slug}`);
    await expect(page.getByRole("link", { name: slug })).toBeVisible();
    await evidencia(page, teste, "CT01");
  });

  test("CT02 - recusa foto de 5 MB mais 1 byte", async ({ page }, teste) => {
    const slug = slugUnico("foto-acima");
    await page.locator("#id_nome").fill(slug);
    await preencherSlug(page, slug);
    await page.locator("#id_foto").setInputFiles(fotoCom(CINCO_MB + 1));
    await salvar(page);

    const mensagem = page.getByText("O limite é 5 MB.");
    await expect(mensagem).toBeVisible();
    // O campo da foto fica no meio do formulário: sem rolar, não sai no print.
    await mensagem.evaluate((elemento) => elemento.scrollIntoView({ block: "center" }));
    await evidencia(page, teste, "CT02");
    await page.goto(`/admin/rede/coletivo/?q=${slug}`);
    await expect(page.getByRole("link", { name: slug })).toHaveCount(0);
  });

  test("CT03 - recusa slug repetido", async ({ page }, teste) => {
    await page.locator("#id_nome").fill("Teste Slug Repetido");
    await preencherSlug(page, "e2e-pao-da-terra");
    await salvar(page);

    await expect(page.getByText("Coletivo com este Slug já existe.")).toBeVisible();
    await evidencia(page, teste, "CT03");
    await page.goto("/admin/rede/coletivo/?q=Teste Slug Repetido");
    await expect(page.getByRole("link", { name: "Teste Slug Repetido" })).toHaveCount(0);
  });
});
