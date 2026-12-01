/**
 * Os cartões de indicadores do Relatório.
 *
 * O que quebraria em silêncio: o mínimo da aptidão escrito à mão (a regra muda
 * no backend e o texto continua dizendo 3) e o plural errado em "1 coletivos".
 */
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CartoesDeIndicadores } from "@/componentes/relatorio/CartoesDeIndicadores";
import type { IndicadoresDoRelatorio } from "@/tipos/api";

const INDICADORES: IndicadoresDoRelatorio = {
  total_coletivos: 48,
  por_situacao: [
    { slug: "regular", nome: "Regular", total: 39 },
    { slug: "em_transicao", nome: "Em transição", total: 6 },
    { slug: "encerrado", nome: "Encerrado", total: 3 },
  ],
  aptidao: { minimo_de_pessoas: 3, aptos: 31, nao_aptos: 17 },
  total_membros: 1214,
};

function cartoes() {
  return within(screen.getByRole("list", { name: "Indicadores" }))
    .getAllByRole("listitem")
    .filter((item) => item.parentElement?.getAttribute("aria-label") === "Indicadores");
}

describe("CartoesDeIndicadores", () => {
  it("mostra os quatro cartões, cada um com o rótulo e o número juntos", () => {
    render(<CartoesDeIndicadores indicadores={INDICADORES} />);

    const [coletivos, membros, aptidao, situacao] = cartoes();
    expect(cartoes()).toHaveLength(4);
    expect(coletivos).toHaveTextContent("Coletivos cadastrados48");
    expect(membros).toHaveTextContent("Membros cadastrados1.214");
    expect(aptidao).toHaveTextContent("31 de 48 coletivos");
    expect(situacao).toHaveTextContent("Regular39");
    expect(situacao).toHaveTextContent("Em transição6");
    expect(situacao).toHaveTextContent("Encerrado3");
  });

  it("o cartão de aptidão usa o mínimo vindo da API e avisa que é provisório", () => {
    render(
      <CartoesDeIndicadores
        indicadores={{ ...INDICADORES, aptidao: { minimo_de_pessoas: 5, aptos: 2, nao_aptos: 46 } }}
      />,
    );

    expect(screen.getByText("Com pelo menos 5 pessoas cadastradas")).toBeInTheDocument();
    expect(screen.queryByText(/pelo menos 3/)).not.toBeInTheDocument();
    expect(screen.getByText(/Indicador provisório/)).toBeInTheDocument();
  });

  it("usa o singular quando o total é 1", () => {
    render(
      <CartoesDeIndicadores
        indicadores={{
          ...INDICADORES,
          total_coletivos: 1,
          total_membros: 1,
          aptidao: { minimo_de_pessoas: 1, aptos: 1, nao_aptos: 0 },
        }}
      />,
    );

    const [coletivos, membros, aptidao] = cartoes();
    expect(coletivos).toHaveTextContent("Coletivo cadastrado1");
    expect(membros).toHaveTextContent("Membro cadastrado1");
    expect(aptidao).toHaveTextContent("Com pelo menos 1 pessoa cadastrada");
    expect(aptidao).toHaveTextContent("1 de 1 coletivo");
    expect(aptidao).not.toHaveTextContent("1 coletivos");
  });
});
