/**
 * A fronteira de erro da Área da equipe.
 *
 * Duas coisas: o botão usa `retry()`, que busca os dados de novo (o `reset()`
 * deixaria a página quebrada com o servidor acordando), e a mensagem do erro,
 * que pode ter a URL interna da API, não chega à tela.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ErroDaEquipe from "@/app/equipe/error";

const ERRO = new Error("A API respondeu 502 para http://backend-interno:8001/api/equipe/");

describe("ErroDaEquipe", () => {
  it("o botão chama retry", () => {
    const retry = vi.fn();
    render(<ErroDaEquipe error={ERRO} retry={retry} />);

    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));

    expect(retry).toHaveBeenCalledOnce();
  });

  it("explica o servidor acordando e não mostra a mensagem do erro", () => {
    const { container } = render(<ErroDaEquipe error={ERRO} retry={vi.fn()} />);

    expect(
      screen.getByRole("heading", { name: "Não foi possível carregar o relatório" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/cerca de 1 minuto/)).toBeInTheDocument();
    expect(container).not.toHaveTextContent("backend-interno");
    expect(container).not.toHaveTextContent("502");
  });

  it("oferece a volta ao Admin", () => {
    render(<ErroDaEquipe error={ERRO} retry={vi.fn()} />);

    expect(screen.getByRole("link", { name: "Voltar ao Admin" })).toHaveAttribute("href", "/admin/");
  });
});
