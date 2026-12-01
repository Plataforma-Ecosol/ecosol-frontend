/**
 * O esqueleto do Relatório: avisa a espera e respeita quem pede menos movimento.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import CarregandoRelatorio from "@/app/equipe/relatorio/loading";

describe("CarregandoRelatorio", () => {
  it("anuncia o carregamento e avisa que pode levar cerca de 1 minuto", () => {
    render(<CarregandoRelatorio />);

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Carregando o relatório…");
    expect(status).toHaveTextContent("cerca de 1 minuto");
  });

  it("tem o esqueleto dos quatro cartões e dos três gráficos, sem animar com movimento reduzido", () => {
    const { container } = render(<CarregandoRelatorio />);

    expect(container.querySelectorAll('[data-esqueleto="cartao"]')).toHaveLength(4);
    const graficos = container.querySelectorAll('[data-esqueleto="grafico"]');
    expect(graficos).toHaveLength(3);
    expect(graficos[0]).toHaveClass("animate-pulse", "motion-reduce:animate-none");
  });
});
