/**
 * A página do Relatório da equipe, com a API e a guarda simuladas.
 *
 * Quem autoriza é o Django, e a guarda (`exigirEquipe`) tem os próprios
 * testes. Aqui fica o que é da página: chamar a API com o recorte certo, e
 * mandar ao login quando a sessão expira entre uma chamada e outra.
 */
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { DistribuicaoDoRelatorio, IndicadoresDoRelatorio } from "@/tipos/api";

const buscarIndicadoresDoRelatorio = vi.fn();
const buscarDistribuicaoDoRelatorio = vi.fn();
vi.mock("@/lib/api", () => ({
  buscarIndicadoresDoRelatorio: (f: unknown) => buscarIndicadoresDoRelatorio(f),
  buscarDistribuicaoDoRelatorio: (f: unknown) => buscarDistribuicaoDoRelatorio(f),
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

const DISTRIBUICAO: DistribuicaoDoRelatorio = {
  total: 48,
  por_bairro: [
    { bairro: "Centro", total: 30 },
    { bairro: null, total: 18 },
  ],
  por_categoria: [{ id: 1, nome: "Alimentação", slug: "alimentacao", total: 48 }],
  por_mes: [
    { mes: "2026-10", total: 20 },
    { mes: "2026-11", total: 28 },
  ],
};

beforeEach(() => {
  vi.clearAllMocks();
  exigirEquipe.mockResolvedValue({ nome: "Jean" });
  buscarIndicadoresDoRelatorio.mockResolvedValue(INDICADORES);
  buscarDistribuicaoDoRelatorio.mockResolvedValue(DISTRIBUICAO);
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

  it("com dados, mostra os três gráficos", async () => {
    render(await RelatorioDaEquipe());

    const titulos = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(titulos).toEqual(["Coletivos por bairro", "Coletivos por categoria", "Cadastros por mês"]);
  });

  it.each(["indicadores", "distribuicao"])(
    "se a API de %s devolver null (sessão expirou), manda ao login",
    async (qual) => {
      (qual === "indicadores"
        ? buscarIndicadoresDoRelatorio
        : buscarDistribuicaoDoRelatorio
      ).mockResolvedValue(null);

      await expect(RelatorioDaEquipe()).rejects.toThrow("NEXT_REDIRECT");
      expect(redirect).toHaveBeenCalledWith("/admin/login/?next=%2Fequipe%2Frelatorio");
    },
  );
});
