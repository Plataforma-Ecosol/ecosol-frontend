/**
 * As regras puras do Relatório da equipe.
 */
import { describe, expect, it } from "vitest";

import { linhasDeBairro, linhasDeCategoria, mesPorExtenso, rotuloDoMes } from "@/lib/relatorio";

/** `n` bairros, do maior total para o menor, como a API devolve. */
function bairros(n: number) {
  return Array.from({ length: n }, (_, i) => ({ bairro: `Bairro ${i + 1}`, total: 100 - i }));
}

const soma = (linhas: { total: number }[]) => linhas.reduce((t, l) => t + l.total, 0);

describe("linhasDeBairro", () => {
  it("com 12 bairros, mostra 10 e junta os outros 2", () => {
    const linhas = linhasDeBairro(bairros(12));

    expect(linhas).toHaveLength(11);
    expect(linhas.slice(0, 10).every((l) => l.tipo === "normal")).toBe(true);
    expect(linhas[10]).toEqual({ rotulo: "Outros (2 bairros)", total: 89 + 90, tipo: "outros" });
  });

  it("com 11 bairros, mostra os 11 pelo nome: \"Outros (1 bairro)\" esconderia informação", () => {
    const linhas = linhasDeBairro(bairros(11));

    expect(linhas).toHaveLength(11);
    expect(linhas.map((l) => l.rotulo)).toContain("Bairro 11");
    expect(linhas.some((l) => l.tipo === "outros")).toBe(false);
  });

  it("a linha sem bairro vira \"Bairro não informado\", sempre por último", () => {
    const linhas = linhasDeBairro([...bairros(14), { bairro: null, total: 7 }]);

    expect(linhas.at(-1)).toEqual({
      rotulo: "Bairro não informado",
      total: 7,
      tipo: "sem-informacao",
    });
    expect(linhas.at(-2)?.tipo).toBe("outros");
  });

  it("a soma das linhas é igual à da entrada", () => {
    const entrada = [...bairros(30), { bairro: null, total: 4 }];

    expect(soma(linhasDeBairro(entrada))).toBe(soma(entrada));
  });

  it("aceita outro limite", () => {
    const linhas = linhasDeBairro(bairros(5), 2);

    expect(linhas.map((l) => l.rotulo)).toEqual(["Bairro 1", "Bairro 2", "Outros (3 bairros)"]);
  });

  it("sem bairros, nenhuma linha", () => {
    expect(linhasDeBairro([])).toEqual([]);
  });
});

describe("linhasDeCategoria", () => {
  it("mostra todas as categorias, e a nula vira \"Sem categoria\", por último", () => {
    const linhas = linhasDeCategoria([
      { id: 1, nome: "Alimentação", slug: "alimentacao", total: 9 },
      { id: 2, nome: "Artesanato", slug: "artesanato", total: 4 },
      { id: null, nome: null, slug: null, total: 3 },
    ]);

    expect(linhas).toEqual([
      { rotulo: "Alimentação", total: 9, tipo: "normal" },
      { rotulo: "Artesanato", total: 4, tipo: "normal" },
      { rotulo: "Sem categoria", total: 3, tipo: "sem-informacao" },
    ]);
  });
});

describe("rotuloDoMes", () => {
  it("\"2026-09\" vira set/2026", () => {
    expect(rotuloDoMes("2026-09")).toEqual({ mes: "set", ano: "2026" });
  });

  it("janeiro e dezembro", () => {
    expect(rotuloDoMes("2027-01")).toEqual({ mes: "jan", ano: "2027" });
    expect(rotuloDoMes("2025-12")).toEqual({ mes: "dez", ano: "2025" });
  });
});

describe("mesPorExtenso", () => {
  it("\"2025-12\" vira \"dezembro de 2025\"", () => {
    expect(mesPorExtenso("2025-12")).toBe("dezembro de 2025");
    expect(mesPorExtenso("2026-03")).toBe("março de 2026");
  });
});
