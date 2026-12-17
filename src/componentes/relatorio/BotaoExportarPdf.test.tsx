/**
 * O botão "Exportar PDF" só abre a impressão do navegador.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BotaoExportarPdf } from "@/componentes/relatorio/BotaoExportarPdf";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("BotaoExportarPdf", () => {
  it("o clique chama window.print", () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    render(<BotaoExportarPdf />);

    fireEvent.click(screen.getByRole("button", { name: "Exportar PDF" }));

    expect(print).toHaveBeenCalledOnce();
  });

  it("explica o próximo passo e some na impressão", () => {
    const { container } = render(<BotaoExportarPdf />);

    expect(screen.getByText("Na janela que abrir, escolha Salvar como PDF.")).toBeInTheDocument();
    expect(container.firstChild).toHaveClass("print:hidden");
  });
});
