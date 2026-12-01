/**
 * O gráfico de barras horizontais do Relatório.
 *
 * Nenhum valor pode depender só da cor: cada barra tem o rótulo e o número
 * escritos, e a barra em si fica fora da árvore de acessibilidade.
 */
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GraficoDeBarras } from "@/componentes/relatorio/GraficoDeBarras";
import type { LinhaDoGrafico } from "@/lib/relatorio";

const LINHAS: LinhaDoGrafico[] = [
  { rotulo: "Centro", total: 9, tipo: "normal" },
  { rotulo: "Icaraí", total: 3, tipo: "normal" },
  { rotulo: "Outros (4 bairros)", total: 6, tipo: "outros" },
  { rotulo: "Bairro não informado", total: 1, tipo: "sem-informacao" },
];

function renderizar(linhas = LINHAS) {
  return render(
    <GraficoDeBarras titulo="Coletivos por bairro" nota="Uma nota." linhas={linhas} />,
  );
}

describe("GraficoDeBarras", () => {
  it("é uma figura com o título num h2 e a nota", () => {
    renderizar();

    const figura = screen.getByRole("figure");
    expect(within(figura).getByRole("heading", { level: 2 })).toHaveTextContent(
      "Coletivos por bairro",
    );
    expect(within(figura).getByText("Uma nota.")).toBeInTheDocument();
  });

  it("tem um item de lista por linha, com rótulo e valor legíveis", () => {
    renderizar();

    const itens = screen.getAllByRole("listitem");
    expect(itens).toHaveLength(4);
    expect(itens[0]).toHaveTextContent("Centro: 9 coletivos");
    expect(itens[3]).toHaveTextContent("Bairro não informado: 1 coletivo");
  });

  it("a barra fica fora do leitor de tela", () => {
    const { container } = renderizar();

    const barras = container.querySelectorAll("[data-tipo]");
    expect(barras).toHaveLength(4);
    barras.forEach((barra) => expect(barra.parentElement).toHaveAttribute("aria-hidden", "true"));
  });

  it("a maior linha ocupa 100% e as outras são proporcionais", () => {
    const { container } = renderizar();

    const larguras = [...container.querySelectorAll<HTMLElement>("[data-tipo]")].map(
      (barra) => barra.style.width,
    );
    expect(larguras[0]).toBe("100%");
    expect(parseFloat(larguras[1])).toBeCloseTo(33.33, 1);
  });

  it("\"outros\" e \"sem informação\" têm cores próprias", () => {
    const { container } = renderizar();

    expect(container.querySelector('[data-tipo="normal"]')).toHaveClass("bg-azul");
    expect(container.querySelector('[data-tipo="outros"]')).toHaveClass("bg-dourado");
    expect(container.querySelector('[data-tipo="sem-informacao"]')).toHaveClass("bg-texto/30");
    expect(screen.getByText("Bairro não informado")).toHaveClass("text-texto/70");
  });

  it("um total acima de zero nunca some: a barra tem largura mínima", () => {
    const { container } = renderizar([
      { rotulo: "Grande", total: 1000, tipo: "normal" },
      { rotulo: "Pequeno", total: 1, tipo: "normal" },
    ]);

    expect(container.querySelectorAll("[data-tipo]")[1]).toHaveClass("min-w-1");
  });
});
