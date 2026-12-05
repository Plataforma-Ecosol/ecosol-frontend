/**
 * GUARDA DAS PÁGINAS INSTITUCIONAIS. NÃO APAGUE SEM UMA DECISÃO REGISTRADA.
 *
 * A ITES desenvolveu esta plataforma e vai sair do projeto, e a Casa Azul vai
 * ficar com o controle total dela. Ficou combinado que as páginas da
 * ITES/IFRJ e da Economia Solidária continuam no ar depois disso, com o texto
 * no código e fora do Admin (ver
 * `docs/PRD/PRD_Saiba_Mais_Subgrupos_Estaticos_v1.md` e a seção "Páginas
 * institucionais do Saiba mais" do README).
 *
 * Este teste falha se uma delas sair da lista, da geração no build ou do
 * sitemap, se ficar sem conteúdo, ou se o crédito da ITES sumir. Mudar o texto
 * é permitido e não quebra nada aqui. Para remover uma página, é preciso
 * apagar este teste, e isso fica visível no PR.
 *
 * Quando o subgrupo do Fórum de Economia Solidária de Niterói entrar, o slug
 * dele entra em `INSTITUCIONAIS`.
 */
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SUBGRUPOS } from "@/lib/saiba-mais";

// O sitemap também lista coletivos e eventos; aqui só interessam os subgrupos.
vi.mock("@/lib/api", () => {
  const vazio = { count: 0, next: null, previous: null, results: [] };
  return {
    listarColetivos: async () => vazio,
    listarEventos: async () => vazio,
  };
});

const { default: PaginaDoSubgrupo, generateStaticParams } = await import(
  "@/app/saiba-mais/[subgrupo]/page"
);
const { default: sitemap } = await import("@/app/sitemap");
const { ConteudoItesIfrj } = await import("@/componentes/saiba-mais/ConteudoItesIfrj");

const INSTITUCIONAIS = ["economia-solidaria", "ites-ifrj"] as const;

describe.each(INSTITUCIONAIS)("página institucional %s", (slug) => {
  it("está na lista dos subgrupos", () => {
    expect(SUBGRUPOS.map((subgrupo) => subgrupo.slug)).toContain(slug);
  });

  it("é gerada no build", () => {
    expect(generateStaticParams()).toContainEqual({ subgrupo: slug });
  });

  it("está no sitemap", async () => {
    const urls = (await sitemap()).map((entrada) => entrada.url);

    expect(urls).toContain(`http://localhost:3000/saiba-mais/${slug}`);
  });

  it("tem conteúdo: um h1 e pelo menos uma seção com título e texto", async () => {
    render(await PaginaDoSubgrupo({ params: Promise.resolve({ subgrupo: slug }) }));

    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    const secoes = screen.getAllByRole("heading", { level: 2 });
    expect(secoes.length).toBeGreaterThan(0);
    const primeira = secoes[0].closest("section");
    expect(primeira?.textContent?.trim().length ?? 0).toBeGreaterThan(secoes[0].textContent!.length);
  });
});

describe("crédito da ITES", () => {
  it("diz quem desenvolveu a plataforma, a licença e onde está o código", () => {
    render(<ConteudoItesIfrj />);

    const credito = within(screen.getByRole("heading", { name: "Quem faz a plataforma" }).closest("section")!);
    expect(credito.getByText(/ITES, a Incubadora Tecnológica de Empreendimentos Solidários/)).toBeInTheDocument();
    expect(credito.getByText(/IFRJ Campus Niterói/)).toBeInTheDocument();
    expect(credito.getByText(/GPLv3/)).toBeInTheDocument();
    expect(credito.getByRole("link", { name: /Ver o código no GitHub/ })).toHaveAttribute(
      "href",
      "https://github.com/Plataforma-Ecosol",
    );
  });
});
