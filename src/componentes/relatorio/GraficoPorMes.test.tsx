/**
 * As colunas de cadastros por mês do Relatório.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GraficoPorMes } from "@/componentes/relatorio/GraficoPorMes";

const POR_MES = [
  { mes: "2025-12", total: 2 },
  { mes: "2026-01", total: 0 },
  { mes: "2026-02", total: 7 },
  { mes: "2026-03", total: 4 },
];

describe("GraficoPorMes", () => {
  it("desenha uma coluna por mês com total acima de zero, e nenhuma no mês zerado", () => {
    const { container } = render(<GraficoPorMes porMes={POR_MES} />);

    expect(container.querySelectorAll("rect")).toHaveLength(3);
    const janeiro = container.querySelector('[data-mes="2026-01"]');
    expect(janeiro?.querySelector("rect")).toBeNull();
    // O "0" continua escrito na linha de base.
    expect(janeiro).toHaveTextContent("0");
  });

  it("o mês de maior total fica em dourado, e a legenda explica", () => {
    const { container } = render(<GraficoPorMes porMes={POR_MES} />);

    const destaques = container.querySelectorAll('rect[data-destaque="sim"]');
    expect(destaques).toHaveLength(1);
    expect(destaques[0]).toHaveClass("fill-dourado");
    expect(container.querySelector('[data-mes="2025-12"] rect')).toHaveClass("fill-azul");
    expect(screen.getByText(/Em dourado, o mês com mais cadastros \(fev\/2026: 7\)/)).toBeInTheDocument();
  });

  it("em caso de empate, todos os meses de maior total ficam em destaque", () => {
    const { container } = render(
      <GraficoPorMes
        porMes={[
          { mes: "2026-01", total: 5 },
          { mes: "2026-02", total: 3 },
          { mes: "2026-03", total: 5 },
        ]}
      />,
    );

    expect(container.querySelectorAll('rect[data-destaque="sim"]')).toHaveLength(2);
    expect(screen.getByText(/os meses com mais cadastros \(jan\/2026: 5, mar\/2026: 5\)/)).toBeInTheDocument();
  });

  it("o SVG é uma imagem com o resumo do primeiro ao último mês", () => {
    render(<GraficoPorMes porMes={POR_MES} />);

    expect(
      screen.getByRole("img", { name: "Cadastros por mês, de dezembro de 2025 a março de 2026" }),
    ).toBeInTheDocument();
  });

  it("tem uma tabela para o leitor de tela com todos os meses", () => {
    render(<GraficoPorMes porMes={POR_MES} />);

    const tabela = screen.getByRole("table", { name: "Cadastros por mês" });
    // `sr-only` no invólucro: na própria `<table>` ela cresce com as linhas e
    // vaza para baixo do rodapé.
    expect(tabela).not.toHaveClass("sr-only");
    expect(tabela.parentElement).toHaveClass("sr-only");
    const linhas = screen.getAllByRole("row").slice(1);
    expect(linhas.map((linha) => linha.textContent)).toEqual([
      "dezembro de 20252",
      "janeiro de 20260",
      "fevereiro de 20267",
      "março de 20264",
    ]);
  });

  it("cada coluna tem o tooltip nativo, e o ano aparece no primeiro mês e em cada janeiro", () => {
    const { container } = render(<GraficoPorMes porMes={POR_MES} />);

    expect(container.querySelector('[data-mes="2026-02"] title')).toHaveTextContent("fev/2026: 7");
    const textos = (mes: string) =>
      [...container.querySelectorAll(`[data-mes="${mes}"] text`)].map((t) => t.textContent);
    expect(textos("2025-12")).toEqual(["2", "dez", "2025"]);
    expect(textos("2026-01")).toEqual(["0", "jan", "2026"]);
    expect(textos("2026-02")).toEqual(["7", "fev"]);
  });

  it("acima de 12 meses, o bloco rola na horizontal", () => {
    const meses = Array.from({ length: 14 }, (_, i) => ({
      mes: `${2025 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`,
      total: i,
    }));
    const { container } = render(<GraficoPorMes porMes={meses} />);

    expect(container.querySelector("svg")?.parentElement).toHaveClass("overflow-x-auto");
  });

  it("sem meses, não desenha nada", () => {
    const { container } = render(<GraficoPorMes porMes={[]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
