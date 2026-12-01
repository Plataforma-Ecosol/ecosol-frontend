/**
 * As regras puras do Relatório da equipe.
 */
import { describe, expect, it } from "vitest";

import {
  SITUACOES,
  atalhosDePeriodo,
  descricaoDoRecorte,
  filtrosDoRelatorio,
  hojeEmSaoPaulo,
  linhasDeBairro,
  linhasDeCategoria,
  mesPorExtenso,
  rotuloDoMes,
  temFiltro,
} from "@/lib/relatorio";
import type { IndicadoresDoRelatorio } from "@/tipos/api";

const POR_SITUACAO: IndicadoresDoRelatorio["por_situacao"] = [
  { slug: "regular", nome: "Regular", total: 3 },
  { slug: "em_transicao", nome: "Em transição", total: 1 },
  { slug: "encerrado", nome: "Encerrado", total: 0 },
];

describe("SITUACOES", () => {
  it("são exatamente as de Coletivo.Situacao no backend", () => {
    // Guarda contra divergir do model: situação nova lá precisa entrar aqui.
    expect(SITUACOES).toEqual(["regular", "em_transicao", "encerrado"]);
  });
});

describe("filtrosDoRelatorio", () => {
  it("datas válidas e situação da lista passam", () => {
    expect(
      filtrosDoRelatorio({ de: "2026-06-01", ate: "2026-11-30", situacao: "em_transicao" }),
    ).toEqual({ de: "2026-06-01", ate: "2026-11-30", situacao: "em_transicao" });
  });

  it("sem parâmetros, nenhum filtro", () => {
    expect(filtrosDoRelatorio({})).toEqual({});
  });

  it.each([
    ["formato brasileiro", { de: "01/06/2026" }],
    ["mês que não existe", { de: "2026-13-01" }],
    ["dia que não existe", { ate: "2026-02-30" }],
    ["situação fora da lista", { situacao: "xyz" }],
    ["situação com maiúscula", { situacao: "Regular" }],
    ["valores vazios", { de: "", ate: "", situacao: "" }],
  ])("descarta %s", (_caso, parametros) => {
    expect(filtrosDoRelatorio(parametros)).toEqual({});
  });

  it("parâmetro repetido usa o primeiro", () => {
    expect(
      filtrosDoRelatorio({ de: ["2026-01-01", "2026-02-01"], situacao: ["encerrado", "regular"] }),
    ).toEqual({ de: "2026-01-01", situacao: "encerrado" });
  });

  it("de depois de ate: as duas trocam de lugar", () => {
    expect(filtrosDoRelatorio({ de: "2026-11-30", ate: "2026-01-01" })).toEqual({
      de: "2026-01-01",
      ate: "2026-11-30",
    });
  });
});

describe("temFiltro", () => {
  it("só com algum filtro", () => {
    expect(temFiltro({})).toBe(false);
    expect(temFiltro({ de: "2026-01-01" })).toBe(true);
    expect(temFiltro({ situacao: "regular" })).toBe(true);
  });
});

describe("atalhosDePeriodo", () => {
  it("a partir de 30/11/2026", () => {
    expect(atalhosDePeriodo("2026-11-30")).toEqual([
      { rotulo: "Todo o período" },
      { rotulo: "Últimos 12 meses", de: "2025-11-30", ate: "2026-11-30" },
      { rotulo: "Últimos 6 meses", de: "2026-05-30", ate: "2026-11-30" },
      { rotulo: "Último mês", de: "2026-10-30", ate: "2026-11-30" },
    ]);
  });

  it("dia que não existe no mês de destino vira o último dia dele", () => {
    const ultimoMes = (hoje: string) => atalhosDePeriodo(hoje)[3].de;

    expect(ultimoMes("2026-03-31")).toBe("2026-02-28");
    expect(ultimoMes("2028-03-31")).toBe("2028-02-29");
    expect(atalhosDePeriodo("2026-08-31")[2].de).toBe("2026-02-28");
  });

  it("atravessa a virada do ano", () => {
    expect(atalhosDePeriodo("2026-01-15")[3].de).toBe("2025-12-15");
  });
});

describe("hojeEmSaoPaulo", () => {
  it("às 23h30 de 30/11 em São Paulo (02h30 de 01/12 em UTC), ainda é 30/11", () => {
    expect(hojeEmSaoPaulo(new Date("2026-12-01T02:30:00Z"))).toBe("2026-11-30");
  });
});

describe("descricaoDoRecorte", () => {
  it.each([
    [{}, "Todos os coletivos cadastrados"],
    [{ de: "2026-06-01", ate: "2026-11-30" }, "Cadastrados de 01/06/2026 a 30/11/2026"],
    [{ de: "2026-06-01" }, "Cadastrados a partir de 01/06/2026"],
    [{ ate: "2026-11-30" }, "Cadastrados até 30/11/2026"],
    [{ situacao: "em_transicao" as const }, "Todos os coletivos cadastrados · Situação: Em transição"],
    [
      { de: "2026-06-01", ate: "2026-11-30", situacao: "regular" as const },
      "Cadastrados de 01/06/2026 a 30/11/2026 · Situação: Regular",
    ],
  ])("%o → %s", (filtros, esperado) => {
    expect(descricaoDoRecorte(filtros, POR_SITUACAO)).toBe(esperado);
  });
});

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
