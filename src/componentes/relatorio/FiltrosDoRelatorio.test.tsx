/**
 * Os filtros do Relatório: atalhos, datas, situação e o recorte atual.
 *
 * Fora do Next não há roteador, e o `<Form>` vira um `<form>` comum; o que se
 * confere é o HTML que vale também sem JavaScript.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FiltrosDoRelatorio } from "@/componentes/relatorio/FiltrosDoRelatorio";
import type { FiltrosDoRelatorio as Filtros, IndicadoresDoRelatorio } from "@/tipos/api";

const SITUACOES: IndicadoresDoRelatorio["por_situacao"] = [
  { slug: "regular", nome: "Regular", total: 3 },
  { slug: "em_transicao", nome: "Em transição", total: 1 },
  { slug: "encerrado", nome: "Encerrado", total: 0 },
];

function renderizar(filtros: Filtros = {}) {
  return render(<FiltrosDoRelatorio filtros={filtros} situacoes={SITUACOES} hoje="2026-11-30" />);
}

describe("FiltrosDoRelatorio", () => {
  it("é um formulário GET para a própria página", () => {
    const { container } = renderizar();
    const form = container.querySelector("form");

    expect(form?.method).toBe("get");
    expect(form).toHaveAttribute("action", "/equipe/relatorio");
  });

  it("os campos mostram os valores da URL", () => {
    renderizar({ de: "2026-06-01", ate: "2026-11-30", situacao: "em_transicao" });

    expect(screen.getByLabelText("De")).toHaveValue("2026-06-01");
    expect(screen.getByLabelText("Até")).toHaveValue("2026-11-30");
    expect(screen.getByLabelText("Situação")).toHaveValue("em_transicao");
  });

  it("o select tem \"Todas as situações\" e as opções vindas da API", () => {
    renderizar();

    const opcoes = screen.getAllByRole("option");
    expect(opcoes.map((o) => [o.getAttribute("value"), o.textContent])).toEqual([
      ["", "Todas as situações"],
      ["regular", "Regular"],
      ["em_transicao", "Em transição"],
      ["encerrado", "Encerrado"],
    ]);
    expect(screen.getByLabelText("Situação")).toHaveValue("");
  });

  it("sem filtro, \"Todo o período\" é o atalho ativo", () => {
    renderizar();

    expect(screen.getByRole("link", { name: "Todo o período" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByRole("link", { name: "Últimos 12 meses" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("o atalho fica ativo quando as datas da URL batem com as dele", () => {
    renderizar({ de: "2026-05-30", ate: "2026-11-30" });

    expect(screen.getByRole("link", { name: "Últimos 6 meses" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByRole("link", { name: "Todo o período" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("datas digitadas que não batem com nenhum atalho não ativam nenhum", () => {
    renderizar({ de: "2026-05-29", ate: "2026-11-30" });

    expect(screen.queryAllByRole("link", { current: true })).toHaveLength(0);
  });

  it("os atalhos preenchem de e ate, e mantêm a situação", () => {
    renderizar({ situacao: "regular" });

    expect(screen.getByRole("link", { name: "Último mês" })).toHaveAttribute(
      "href",
      "/equipe/relatorio?de=2026-10-30&ate=2026-11-30&situacao=regular",
    );
    expect(screen.getByRole("link", { name: "Todo o período" })).toHaveAttribute(
      "href",
      "/equipe/relatorio?situacao=regular",
    );
  });

  it("\"Limpar filtros\" só aparece com filtro", () => {
    const { unmount } = renderizar();
    expect(screen.queryByRole("link", { name: "Limpar filtros" })).not.toBeInTheDocument();
    unmount();

    renderizar({ situacao: "encerrado" });
    expect(screen.getByRole("link", { name: "Limpar filtros" })).toHaveAttribute(
      "href",
      "/equipe/relatorio",
    );
  });

  it("descreve o recorte atual", () => {
    renderizar({ de: "2026-06-01", ate: "2026-11-30", situacao: "regular" });

    expect(
      screen.getByText("Cadastrados de 01/06/2026 a 30/11/2026 · Situação: Regular"),
    ).toBeInTheDocument();
  });
});
