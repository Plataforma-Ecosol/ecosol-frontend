/**
 * O redirecionamento do antigo `/saiba-mais#contato`.
 *
 * O `window.location` do jsdom não deixa trocar o `replace`, então o teste usa
 * um objeto falso, só com o que o componente lê e chama.
 */
import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RedirecionaContatoAntigo } from "@/componentes/saiba-mais/RedirecionaContatoAntigo";

const replace = vi.fn();

function abrirCom(hash: string) {
  vi.stubGlobal("location", { ...window.location, hash, replace });
}

afterEach(() => {
  vi.unstubAllGlobals();
  replace.mockClear();
});

describe("RedirecionaContatoAntigo", () => {
  it("com #contato, leva ao contato da Casa Azul sem deixar rastro no histórico", () => {
    abrirCom("#contato");
    render(<RedirecionaContatoAntigo />);

    expect(replace).toHaveBeenCalledOnce();
    expect(replace).toHaveBeenCalledWith("/saiba-mais/casa-azul#contato");
  });

  it.each(["", "#", "#outro", "#contato-antigo"])("com %j, não faz nada", (hash) => {
    abrirCom(hash);
    render(<RedirecionaContatoAntigo />);

    expect(replace).not.toHaveBeenCalled();
  });

  it("não desenha nada", () => {
    abrirCom("");
    const { container } = render(<RedirecionaContatoAntigo />);

    expect(container).toBeEmptyDOMElement();
  });
});
