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

/** As props da página, com os `searchParams` como o Next entrega (uma Promise). */
function comParametros(parametros: Record<string, string | string[]> = {}) {
  return { searchParams: Promise.resolve(parametros) };
}

beforeEach(() => {
  vi.clearAllMocks();
  exigirEquipe.mockResolvedValue({ nome: "Jean" });
  buscarIndicadoresDoRelatorio.mockResolvedValue(INDICADORES);
  buscarDistribuicaoDoRelatorio.mockResolvedValue(DISTRIBUICAO);
});

describe("Relatório da equipe", () => {
  it("mostra a saudação, os cartões e o link de volta ao Admin", async () => {
    render(await RelatorioDaEquipe(comParametros()));

    expect(screen.getByRole("heading", { level: 1, name: "Relatório da equipe" })).toBeInTheDocument();
    expect(screen.getByText("Olá, Jean.")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Indicadores" })).toHaveTextContent("48");
    expect(screen.getByRole("link", { name: /Voltar ao Admin/ })).toHaveAttribute(
      "href",
      expect.stringMatching(/\/admin\/$/),
    );
  });

  it("tem o botão de exportar PDF e o cabeçalho que só aparece na impressão", async () => {
    render(await RelatorioDaEquipe(comParametros({ de: "2026-06-01", ate: "2026-11-30" })));

    expect(screen.getByRole("button", { name: "Exportar PDF" })).toBeInTheDocument();
    const impressao = screen.getByText("Relatório de coletivos · Plataforma ES Niterói")
      .parentElement as HTMLElement;
    expect(impressao).toHaveClass("hidden", "print:block");
    expect(impressao).toHaveTextContent("Cadastrados de 01/06/2026 a 30/11/2026");
    expect(impressao).toHaveTextContent(/Gerado em \d{2}\/\d{2}\/\d{4} às \d{1,2}h/);
  });

  it("filtros, atalhos e o link do Admin somem na impressão, e as cores ficam", async () => {
    const { container } = render(await RelatorioDaEquipe(comParametros()));

    expect(screen.getByRole("region", { name: "Filtros do relatório" })).toHaveClass("print:hidden");
    expect(screen.getByRole("link", { name: /Voltar ao Admin/ }).closest("header")).toHaveClass(
      "print:hidden",
    );
    expect(container.firstChild).toHaveClass("[print-color-adjust:exact]");
  });

  it("com dados, mostra os três gráficos", async () => {
    render(await RelatorioDaEquipe(comParametros()));

    const titulos = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(titulos).toEqual(["Coletivos por bairro", "Coletivos por categoria", "Cadastros por mês"]);
  });

  it("sem coletivos e sem filtro, convida a cadastrar no Admin, sem cartões nem gráficos", async () => {
    buscarIndicadoresDoRelatorio.mockResolvedValue({ ...INDICADORES, total_coletivos: 0 });
    buscarDistribuicaoDoRelatorio.mockResolvedValue({
      total: 0, por_bairro: [], por_categoria: [], por_mes: [],
    });

    render(await RelatorioDaEquipe(comParametros()));

    expect(screen.getByText("Ainda não há coletivos cadastrados.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cadastrar coletivo no Admin" })).toHaveAttribute(
      "href",
      expect.stringMatching(/\/admin\/rede\/coletivo\/add\/$/),
    );
    expect(screen.queryByRole("list", { name: "Indicadores" })).not.toBeInTheDocument();
    expect(screen.queryAllByRole("heading", { level: 2 })).toHaveLength(0);
    // Os filtros continuam na tela.
    expect(screen.getByLabelText("Situação")).toBeInTheDocument();
  });

  it("sem coletivos no filtro, diz isso e oferece limpar os filtros", async () => {
    buscarIndicadoresDoRelatorio.mockResolvedValue({ ...INDICADORES, total_coletivos: 0 });
    buscarDistribuicaoDoRelatorio.mockResolvedValue({
      total: 0, por_bairro: [], por_categoria: [], por_mes: [],
    });

    render(await RelatorioDaEquipe(comParametros({ situacao: "encerrado" })));

    expect(screen.getByText("Nenhum coletivo cadastrado com esse filtro.")).toBeInTheDocument();
    expect(screen.queryByText("Ainda não há coletivos cadastrados.")).not.toBeInTheDocument();
    expect(screen.queryAllByRole("heading", { level: 2 })).toHaveLength(0);
    expect(screen.getAllByRole("link", { name: "Limpar filtros" }).length).toBeGreaterThan(0);
  });

  it("os filtros da URL chegam limpos às duas chamadas da API", async () => {
    await RelatorioDaEquipe(
      comParametros({ de: "2026-11-30", ate: "2026-01-01", situacao: "regular", outro: "x" }),
    );

    const esperado = { de: "2026-01-01", ate: "2026-11-30", situacao: "regular" };
    expect(buscarIndicadoresDoRelatorio).toHaveBeenCalledWith(esperado);
    expect(buscarDistribuicaoDoRelatorio).toHaveBeenCalledWith(esperado);
  });

  it("filtro adulterado não chega à API", async () => {
    await RelatorioDaEquipe(comParametros({ de: "2026-13-01", situacao: "xyz" }));

    expect(buscarIndicadoresDoRelatorio).toHaveBeenCalledWith({});
    expect(buscarDistribuicaoDoRelatorio).toHaveBeenCalledWith({});
    expect(exigirEquipe).toHaveBeenCalledWith("/equipe/relatorio");
  });

  it("a guarda recebe o endereço filtrado, para o login voltar a ele", async () => {
    await RelatorioDaEquipe(comParametros({ situacao: "regular" }));

    expect(exigirEquipe).toHaveBeenCalledWith("/equipe/relatorio?situacao=regular");
  });

  it("mostra os filtros com as situações vindas da API", async () => {
    render(await RelatorioDaEquipe(comParametros({ situacao: "encerrado" })));

    expect(screen.getByLabelText("Situação")).toHaveValue("encerrado");
  });

  it("se a sessão expirar, o login volta ao endereço filtrado", async () => {
    buscarIndicadoresDoRelatorio.mockResolvedValue(null);

    await expect(
      RelatorioDaEquipe(comParametros({ de: "2026-06-01", situacao: "regular" })),
    ).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith(
      "/admin/login/?next=%2Fequipe%2Frelatorio%3Fde%3D2026-06-01%26situacao%3Dregular",
    );
  });

  it.each(["indicadores", "distribuicao"])(
    "se a API de %s devolver null (sessão expirou), manda ao login",
    async (qual) => {
      (qual === "indicadores"
        ? buscarIndicadoresDoRelatorio
        : buscarDistribuicaoDoRelatorio
      ).mockResolvedValue(null);

      await expect(RelatorioDaEquipe(comParametros())).rejects.toThrow("NEXT_REDIRECT");
      expect(redirect).toHaveBeenCalledWith("/admin/login/?next=%2Fequipe%2Frelatorio");
    },
  );
});
