/**
 * A página do Relatório da equipe, com a API e a guarda simuladas.
 *
 * Quem autoriza é o Django, e a guarda (`exigirEquipe`) tem os próprios
 * testes. Aqui fica o que é da página: chamar a API com o recorte certo, e
 * mandar ao login quando a sessão expira entre uma chamada e outra.
 */
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { IndicadoresDoRelatorio } from "@/tipos/api";

const buscarIndicadoresDoRelatorio = vi.fn();
vi.mock("@/lib/api", () => ({
  buscarIndicadoresDoRelatorio: (f: unknown) => buscarIndicadoresDoRelatorio(f),
}));

const exigirEquipe = vi.fn();
vi.mock("@/lib/equipe", () => ({
  exigirEquipe: (voltarPara: string) => exigirEquipe(voltarPara),
  urlDoLogin: (voltarPara: string) => `/admin/login/?next=${encodeURIComponent(voltarPara)}`,
}));

// No Next, `redirect` lança: a página para ali.
const redirect = vi.fn((destino: string) => {
  throw new Error(`NEXT_REDIRECT ${destino}`);
});
vi.mock("next/navigation", () => ({ redirect: (destino: string) => redirect(destino) }));

const { default: RelatorioDaEquipe } = await import("@/app/equipe/relatorio/page");

const INDICADORES: IndicadoresDoRelatorio = {
  total_coletivos: 48,
  por_situacao: [
    { slug: "regular", nome: "Regular", total: 39 },
    { slug: "em_transicao", nome: "Em transição", total: 6 },
    { slug: "encerrado", nome: "Encerrado", total: 3 },
  ],
  aptidao: { minimo_de_pessoas: 3, aptos: 31, nao_aptos: 17 },
  total_membros: 214,
};

beforeEach(() => {
  vi.clearAllMocks();
  exigirEquipe.mockResolvedValue({ nome: "Jean" });
  buscarIndicadoresDoRelatorio.mockResolvedValue(INDICADORES);
});

describe("Relatório da equipe", () => {
  it("mostra a saudação, os cartões e o link de volta ao Admin", async () => {
    render(await RelatorioDaEquipe());

    expect(screen.getByRole("heading", { level: 1, name: "Relatório da equipe" })).toBeInTheDocument();
    expect(screen.getByText("Olá, Jean.")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Indicadores" })).toHaveTextContent("48");
    expect(screen.getByRole("link", { name: /Voltar ao Admin/ })).toHaveAttribute(
      "href",
      expect.stringMatching(/\/admin\/$/),
    );
  });

  it("se a API devolver null (sessão expirou), manda ao login", async () => {
    buscarIndicadoresDoRelatorio.mockResolvedValue(null);

    await expect(RelatorioDaEquipe()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith("/admin/login/?next=%2Fequipe%2Frelatorio");
  });
});
