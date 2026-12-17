# PRD: Testes E2E com Playwright

15/12/2026 · Jean Macedo

## Contexto e objetivo

A atividade de testes de Engenharia de Software (IFRJ, 2026.2, Prof. Helvio) pede casos de teste, automação com o Playwright e evidências de execução para 3 a 5 funcionalidades. Este PRD entrega o **mínimo obrigatório**: três funcionalidades, nove casos de teste, um relatório e a página "Testes" da Wiki.

- **Histórias:** HU12 (cadastrar coletivo), HU15 (cadastrar evento) e HU04 (filtrar coletivos), na [especificação de requisitos](https://github.com/Plataforma-Ecosol/ecosol-docs/blob/main/docs/especificacao-requisitos/historias-de-usuario.md)
- **Repositório:** só o `ecosol-frontend`. O Admin também abre pelo endereço do site, então um projeto Playwright cobre tudo.
- **Ponto de partida:** a `staging`.

### Fora do escopo

Testes unitários novos, matriz de rastreabilidade, documento separado de procedimentos, suítes formais, outros navegadores, CI e correção das falhas encontradas. São opcionais ou não foram pedidos.

## Regras para quem executar (Claude no VS Code)

1. **Não crie branch.** Peça ao desenvolvedor para criar uma a partir da `staging` (sugestão: `test/e2e-playwright`) e só comece depois de conferir que está nela.
2. **Não faça commit sem autorização.** O autor é só o desenvolvedor, sem coautoria do Claude. Quem abre a PR é o desenvolvedor.
3. **Não altere `src/` nem o backend.** Os testes verificam o sistema como ele está.
4. **Rode só contra o Docker local.** Nunca contra a homologação nem o Supabase.
5. **Não mude um resultado esperado para o teste passar.** Se um seletor não funcionar, corrija o seletor. Se o sistema se comportar diferente do esperado, o caso é **reprovado** e vai para o relatório. Não use `test.fail`, `test.skip` nem `waitForTimeout`.
6. **Não invente resultado.** O relatório só traz o que a execução mostrou.
7. **Não acrescente nada além deste PRD.**

## Requisitos selecionados

| História | Critério de aceitação usado |
| --- | --- |
| **HU12:** Como membro da equipe da Casa Paul Singer, quero cadastrar, consultar, editar e excluir coletivos, para manter o cadastro da rede atualizado depois de cada entrevista. | **Cen. 2:** slug repetido é recusado, com o erro no campo, sem gravar nada. **Cen. 3:** foto de exatamente 5 MB é aceita; acima disso é recusada com a mensagem do limite. |
| **HU15:** Como membro da equipe da Casa Paul Singer, quero cadastrar eventos com uma galeria de imagens ordenada, para divulgar a agenda da rede. | **Cen. 1:** evento futuro e ativo aparece na aba "Próximos". **Cen. 2:** fim anterior ao início é recusado, com mensagem dizendo isso, sem gravar nada. |
| **HU04:** Como visitante do portal (sem login), quero filtrar os coletivos por categoria e bairro e compartilhar o endereço da listagem filtrada, para achar coletivos do tipo e do lugar que me interessam e mandar essa lista a outra pessoa. | **Cen. 1:** aparecem só os coletivos da categoria e do bairro escolhidos. **Cen. 5:** link com categoria que não existe mostra a lista vazia, sem página de erro. |

## Casos de teste

Estes textos são a fonte do `docs/testes/casos-de-teste.md`. O modelo é o do guia do professor.

**Pré-condições de todos:** aplicação rodando no Docker local e massa de teste carregada. **CT01 a CT06:** além disso, usuário `equipe-e2e` autenticado no Admin.

### HU12: cadastrar coletivo

| Campo | CT01 | CT02 | CT03 |
| --- | --- | --- | --- |
| Requisito | HU12, cen. 3 | HU12, cen. 3 | HU12, cen. 2 |
| Objetivo | Aceitar foto no limite | Recusar foto logo acima do limite | Recusar slug repetido |
| Tipo | Válido | Inválido | Inválido |
| Técnica | Valor-limite: limite superior interno | Valor-limite: limite superior externo | Classe de equivalência inválida: slug já usado |
| Pré-condição própria | Nenhuma | Nenhuma | Existe um coletivo com o slug `e2e-pao-da-terra` |
| Dados de entrada | Nome e slug únicos; foto de 5.242.880 bytes | Nome e slug únicos; foto de 5.242.881 bytes | Nome "Teste Slug Repetido"; slug `e2e-pao-da-terra` |
| Passos | 1. Abrir Coletivos, adicionar. 2. Preencher nome e slug. 3. Enviar a foto. 4. Clicar em "Salvar". 5. Buscar o coletivo na listagem. | Os mesmos do CT01 | 1. Abrir Coletivos, adicionar. 2. Preencher nome e slug. 3. Clicar em "Salvar". 4. Buscar o nome na listagem. |
| Resultado esperado | Mensagem de sucesso; o coletivo está na listagem | Mensagem "O limite é 5 MB."; o coletivo não está na listagem | Mensagem "Coletivo com este Slug já existe."; o coletivo não está na listagem |

### HU15: cadastrar evento

Início sempre em 20/12/2030, às 14:00.

| Campo | CT04 | CT05 | CT06 |
| --- | --- | --- | --- |
| Requisito | HU15, cen. 1 | HU15, cen. 2 | HU15, cen. 2 |
| Objetivo | Publicar evento válido na agenda | Aceitar fim igual ao início | Recusar fim antes do início |
| Tipo | Válido | Válido | Inválido |
| Técnica | Classe de equivalência válida: fim depois do início | Valor-limite: limite interno | Valor-limite: limite externo |
| Dados de entrada | Fim no mesmo dia, às 18:00 | Fim no mesmo dia, às 14:00 | Fim no mesmo dia, às 13:59 |
| Passos | 1. Abrir Eventos, adicionar. 2. Preencher título, slug, início e fim. 3. Clicar em "Salvar". 4. Abrir a agenda do site e buscar o título. | 1 a 3 do CT04 | 1 a 3 do CT04. 4. Buscar o título na listagem do Admin. |
| Resultado esperado | Mensagem de sucesso; o evento aparece em "Próximos" | Mensagem de sucesso | Mensagem dizendo que o fim não pode ser anterior ao início; o evento não está na listagem |

### HU04: filtrar coletivos

| Campo | CT07 | CT08 | CT09 |
| --- | --- | --- | --- |
| Requisito | HU04, cen. 1 | HU04, cen. 1 | HU04, cen. 5 |
| Objetivo | Mostrar só os coletivos da categoria e do bairro | Informar quando nada atende aos dois filtros | Abrir link com categoria que não existe |
| Tipo | Válido | Válido | Inválido |
| Técnica | Classe de equivalência válida: combinação com resultado | Classe de equivalência válida: combinação sem resultado | Classe de equivalência inválida: categoria inexistente |
| Dados de entrada | Categoria "Teste Alimentação"; bairro "Teste Fonseca" | Categoria "Teste Artesanato"; bairro "Teste Icaraí" | Endereço `/coletivos?categoria=999999` |
| Passos | 1. Abrir `/coletivos`. 2. Abrir "Filtros". 3. Escolher categoria e bairro. 4. Clicar em "Ver resultados". | Os mesmos do CT07 | 1. Abrir o endereço. |
| Resultado esperado | Mostra "1 coletivo." e só "Teste Pão da Terra" | Mostra "Nenhum coletivo encontrado." | Status 200 e "Nenhum coletivo encontrado.", sem página de erro |

### Falha já conhecida

Em um teste anterior na `staging`, o sistema recusou o fim antes do início, mas com a mensagem `Restrição "evento_data_fim_apos_inicio" foi violada.`, que não explica o erro como a HU15 pede. Se isso se repetir, o **CT06 reprova**, e esse é o resultado correto: registre a falha e não corrija. Nesse caso, `npx playwright test` termina com código de erro, o que é esperado.

## O que criar

```
ecosol-frontend/
├── playwright.config.ts
├── tests/
│   ├── massa-de-teste.py
│   ├── apoio.ts
│   ├── coletivo.spec.ts      CT01 a CT03
│   ├── evento.spec.ts        CT04 a CT06
│   └── filtro.spec.ts        CT07 a CT09
└── docs/testes/
    ├── casos-de-teste.md
    ├── relatorio-de-execucao.md
    ├── pagina-testes-wiki.md
    └── evidencias/           CT01.png a CT09.png e playwright-report/
```

O código abaixo passou na checagem de tipos e no lint, e a massa foi carregada com sucesso em um banco local. Os nove testes ainda **não foram executados**. Use-o como está e só ajuste seletores se a execução exigir.

### `playwright.config.ts`

```ts
import { defineConfig, devices } from "@playwright/test";

/** Testes E2E. Rodam só contra o Docker local, nunca contra a homologação. */
export default defineConfig({
  testDir: "./tests",
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://localhost:3000",
    locale: "pt-BR",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
```

### `tests/massa-de-teste.py`

Os nomes começam com "Teste" e os slugs com `e2e-`, para não misturar com os dados locais de quem executa. O script se recusa a rodar em banco que não seja local.

```python
"""Massa dos testes E2E. Roda dentro do Django LOCAL (manage.py shell).

Pode rodar quantas vezes precisar: recria a massa e apaga o que as execuções
anteriores cadastraram (tudo que tem slug começando com "e2e-").
"""
from django.conf import settings

from rede.models import Categoria, Coletivo, Evento, Usuario

host = settings.DATABASES["default"].get("HOST")
if host not in ("db", "localhost", "127.0.0.1"):
    raise SystemExit(f"Banco {host!r} não é local. Nada foi alterado.")

# Limpeza do que os testes criaram antes.
for coletivo in Coletivo.objects.filter(slug__startswith="e2e-"):
    if coletivo.foto:
        coletivo.foto.delete(save=False)
    coletivo.delete()
Evento.objects.filter(slug__startswith="e2e-").delete()

# Conta de teste. A senha só existe no banco local do Docker.
usuario, _ = Usuario.objects.get_or_create(username="equipe-e2e")
usuario.is_staff = usuario.is_superuser = usuario.is_active = True
usuario.set_password("senha-local-e2e")
usuario.save()

alimentacao, _ = Categoria.objects.get_or_create(
    slug="teste-alimentacao", defaults={"nome": "Teste Alimentação"})
artesanato, _ = Categoria.objects.get_or_create(
    slug="teste-artesanato", defaults={"nome": "Teste Artesanato"})

for nome, slug, bairro, categoria in [
    ("Teste Pão da Terra", "e2e-pao-da-terra", "Teste Fonseca", alimentacao),
    ("Teste Sabores do Mar", "e2e-sabores-do-mar", "Teste Icaraí", alimentacao),
    ("Teste Fios do Fonseca", "e2e-fios-do-fonseca", "Teste Fonseca", artesanato),
]:
    Coletivo.objects.create(nome=nome, slug=slug, bairro=bairro).categorias.add(categoria)

print("Massa de teste pronta.")
```

### `tests/apoio.ts`

```ts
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

/** Guarda o print do caso em docs/testes/evidencias e no relatório HTML. */
export async function evidencia(page: Page, teste: TestInfo, caso: string) {
  const path = `docs/testes/evidencias/${caso}.png`;
  await page.screenshot({ path });
  await teste.attach(caso, { path, contentType: "image/png" });
}
```

### `tests/coletivo.spec.ts`

```ts
import { expect, test } from "@playwright/test";

import { entrarNoAdmin, evidencia, salvar, slugUnico } from "./apoio";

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
    await page.locator("#id_slug").fill(slug);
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
    await page.locator("#id_slug").fill(slug);
    await page.locator("#id_foto").setInputFiles(fotoCom(CINCO_MB + 1));
    await salvar(page);

    await expect(page.getByText("O limite é 5 MB.")).toBeVisible();
    await evidencia(page, teste, "CT02");
    await page.goto(`/admin/rede/coletivo/?q=${slug}`);
    await expect(page.getByRole("link", { name: slug })).toHaveCount(0);
  });

  test("CT03 - recusa slug repetido", async ({ page }, teste) => {
    await page.locator("#id_nome").fill("Teste Slug Repetido");
    await page.locator("#id_slug").fill("e2e-pao-da-terra");
    await salvar(page);

    await expect(page.getByText("Coletivo com este Slug já existe.")).toBeVisible();
    await evidencia(page, teste, "CT03");
    await page.goto("/admin/rede/coletivo/?q=Teste Slug Repetido");
    await expect(page.getByRole("link", { name: "Teste Slug Repetido" })).toHaveCount(0);
  });
});
```

### `tests/evento.spec.ts`

```ts
import { expect, test, type Page } from "@playwright/test";

import { entrarNoAdmin, evidencia, salvar, slugUnico } from "./apoio";

const DIA = "20/12/2030";

/** Evento com início às 14:00 e fim na hora pedida, no mesmo dia. */
async function preencherEvento(page: Page, slug: string, horaDoFim: string) {
  await page.locator("#id_titulo").fill(slug);
  await page.locator("#id_slug").fill(slug);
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
```

### `tests/filtro.spec.ts`

```ts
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
```

### Ajustes em arquivos existentes

- **`.gitignore`:** acrescentar `/playwright-report/` e `/test-results/`.
- **`eslint.config.mjs`:** acrescentar em `globalIgnores`: `"playwright-report/**"`, `"test-results/**"` e `"docs/testes/evidencias/**"`. Sem isso, o lint do CI tenta ler os arquivos do relatório.
- **`package.json` e `package-lock.json`:** só a dependência `@playwright/test`, pelo `npm install`.

O Vitest lê apenas `src/**/*.test.*`, então não tenta rodar os arquivos de `tests/`.

## Passo a passo da execução

Comandos na raiz do `ecosol-frontend`, com o Docker Desktop aberto.

1. Conferir a branch com `git status` (regra 1).
2. Instalar:
   ```
   npm install -D @playwright/test
   npx playwright install chromium
   ```
3. Criar os arquivos e os ajustes da seção anterior. Rodar `npm run typecheck`, `npm run lint` e `npm test`.
4. Subir a aplicação e esperar `http://localhost:3000` e `http://localhost:8001/health/` responderem:
   ```
   docker compose -f ../../ecosol-infra/docker-compose.yml up --build -d
   ```
5. Carregar a massa, antes de abrir `/coletivos` no navegador:
   ```
   docker compose -f ../../ecosol-infra/docker-compose.yml cp tests/massa-de-teste.py backend:/tmp/massa.py
   docker compose -f ../../ecosol-infra/docker-compose.yml exec -T backend sh -c "python manage.py shell < /tmp/massa.py"
   ```
   A saída deve terminar com "Massa de teste pronta.".
6. Executar:
   ```
   npx playwright test
   ```
7. Se o CT07 ou o CT08 não achar a categoria no painel, é o cache do site. Recriar o frontend e repetir o passo 6:
   ```
   docker compose -f ../../ecosol-infra/docker-compose.yml up -d --force-recreate --no-deps frontend
   ```
8. Copiar a pasta `playwright-report/` para `docs/testes/evidencias/playwright-report/`. Os prints já são salvos em `docs/testes/evidencias/` pelos próprios testes.
9. Escrever os três documentos da próxima seção.
10. Mostrar ao desenvolvedor o resumo da execução e pedir autorização para o commit. Sugestão: `test(e2e): casos de teste com Playwright`.

Para repetir a execução, voltar ao passo 5. A massa apaga o que os testes anteriores cadastraram.

## Documentos

### `docs/testes/casos-de-teste.md`

As seções "Requisitos selecionados" e "Casos de teste" deste PRD, sem a parte "Falha já conhecida".

### `docs/testes/relatorio-de-execucao.md`

- Data, responsável (perguntar ao desenvolvedor), commit testado, sistema operacional, navegador e versão do Playwright.
- Tabela com uma linha por caso: ID, resultado esperado, resultado obtido, status (aprovado ou reprovado) e link para o print.
- Totais: executados, não executados, aprovados e reprovados.
- Lista de falhas: caso, o que aconteceu, o que era esperado e print.
- Como abrir o relatório completo: `npx playwright show-report docs/testes/evidencias/playwright-report`.

### `docs/testes/pagina-testes-wiki.md`

Texto pronto para colar na página **Testes** da [Wiki](https://github.com/Plataforma-Ecosol/ecosol-docs/wiki). Uma frase de apresentação, os links e o passo a passo para executar (passos 2, 4, 5 e 6). Links, todos em `https://github.com/Plataforma-Ecosol/ecosol-frontend/blob/staging/`:

- requisitos e casos de teste: `docs/testes/casos-de-teste.md`
- scripts: `tests/coletivo.spec.ts`, `tests/evento.spec.ts` e `tests/filtro.spec.ts`
- relatório e evidências: `docs/testes/relatorio-de-execucao.md`

## O que fica com a equipe

1. Criar a branch, autorizar o commit e abrir a PR para a `staging`.
2. Depois do merge, colar o texto na página "Testes" da Wiki. Antes disso os links não abrem.
3. Registrar os cards abaixo no [quadro do frontend](https://github.com/orgs/Plataforma-Ecosol/projects/3), com início, prazo, data de conclusão e responsável. Já existia um card "[Qualidade] E2E Playwright": reaproveitar em vez de duplicar.

| Card | Objetivo | Prioridade |
| --- | --- | --- |
| Descrever os casos de teste (HU04, HU12 e HU15) | Definir casos válidos e inválidos com as técnicas | Alta |
| Automatizar e executar CT01 a CT03 (HU12) | Testar o cadastro de coletivo | Alta |
| Automatizar e executar CT04 a CT06 (HU15) | Testar o cadastro de evento | Alta |
| Automatizar e executar CT07 a CT09 (HU04) | Testar o filtro de coletivos | Alta |
| Elaborar o relatório e publicar a página "Testes" | Registrar resultados, falhas e evidências | Alta |

Se o CT06 reprovar, abrir também um card de bug com o print.

## Critérios de aceite

- [ ] Os nove casos foram executados no Chromium, contra o Docker local.
- [ ] Nenhum arquivo de `src/` foi alterado.
- [ ] `npm run typecheck`, `npm run lint` e `npm test` passam.
- [ ] Há um print por caso executado, e o relatório HTML está em `docs/testes/evidencias/`.
- [ ] O relatório traz esperado, obtido e status de cada caso, e os números batem com a saída do Playwright.
- [ ] Os três documentos existem e não têm dados pessoais reais.
- [ ] Nenhum commit foi feito sem autorização.
