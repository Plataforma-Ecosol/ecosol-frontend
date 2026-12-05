/**
 * A página índice do "Saiba mais": um cartão por subgrupo, e nada mais.
 *
 * O "Fale com a Casa" saiu daqui (ver
 * `docs/PRD/PRD_Saiba_Mais_Subgrupos_Estaticos_v1.md`): o contato oficial
 * mora na página da Casa Azul. O último bloco impede que ele volte sem
 * ninguém perceber. O redirecionamento do antigo `#contato` tem teste próprio,
 * em `RedirecionaContatoAntigo.test.tsx`.
 */
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import SaibaMais, { metadata } from "@/app/saiba-mais/page";

describe("Saiba mais — índice", () => {
  it("o h1 é 'Saiba mais'", () => {
    render(<SaibaMais />);

    expect(screen.getByRole("heading", { level: 1, name: "Saiba mais" })).toBeInTheDocument();
  });

  it("tem um cartão para cada subgrupo, na ordem, com o nome como link", () => {
    render(<SaibaMais />);

    const cartoes = screen.getAllByRole("listitem");
    const links = cartoes.map((cartao) => within(cartao).getByRole("link"));
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["Casa Azul", "/saiba-mais/casa-azul"],
      ["Economia Solidária", "/saiba-mais/economia-solidaria"],
      ["ITES/IFRJ", "/saiba-mais/ites-ifrj"],
    ]);
  });

  it("cada cartão expõe um link só, e o resumo fica fora do nome dele", () => {
    render(<SaibaMais />);

    for (const cartao of screen.getAllByRole("listitem")) {
      expect(within(cartao).getAllByRole("link")).toHaveLength(1);
    }
    expect(screen.getByRole("link", { name: "Casa Azul" })).toBeInTheDocument();
  });

  it("não tem trilha nem pílulas: os cartões já são a navegação", () => {
    render(<SaibaMais />);

    expect(screen.queryByRole("navigation", { name: "Trilha de navegação" })).toBeNull();
    expect(screen.queryByRole("navigation", { name: "Subgrupos do Saiba mais" })).toBeNull();
  });

  it("canônico próprio", () => {
    expect(metadata.alternates?.canonical).toBe("/saiba-mais");
  });
});

describe("Saiba mais — sem bloco de contato", () => {
  it("não tem o 'Fale com a Casa', nem a âncora #contato", () => {
    render(<SaibaMais />);

    expect(screen.queryByRole("heading", { name: "Fale com a Casa" })).toBeNull();
    expect(document.getElementById("contato")).toBeNull();
  });

  it("não tem telefone, e-mail nem botão de copiar", () => {
    const { container } = render(<SaibaMais />);

    expect(container.querySelector('a[href^="tel:"]')).toBeNull();
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("os únicos links são os dos cartões", () => {
    render(<SaibaMais />);

    expect(screen.getAllByRole("link")).toHaveLength(screen.getAllByRole("listitem").length);
  });
});
