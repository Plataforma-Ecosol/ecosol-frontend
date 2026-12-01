/**
 * As regras do Relatório da equipe que não são HTML: o agrupamento dos
 * gráficos, os rótulos dos meses e, mais adiante, os filtros da URL.
 *
 * Funções puras, sem JSX e sem `fetch`, para cada regra ser testada sozinha.
 * Ver `docs/PRD/PRD_Relatorio_de_Coletivos_v1.md`.
 */
import type { DistribuicaoDoRelatorio } from "@/tipos/api";

/** Uma barra de gráfico, já com o texto que vai na tela. */
export type LinhaDoGrafico = {
  rotulo: string;
  total: number;
  /** `outros`: soma dos bairros fora do limite. `sem-informacao`: cadastro sem o dado. */
  tipo: "normal" | "outros" | "sem-informacao";
};

/** Quantos bairros aparecem pelo nome antes de "Outros". */
const LIMITE_DE_BAIRROS = 10;

/**
 * Os bairros com mais coletivos, "Outros (N bairros)" e "Bairro não informado".
 *
 * Niterói tem cerca de 50 bairros, e um gráfico com todos fica ilegível no
 * celular. Se sobrar um bairro só além do limite, ele aparece pelo nome:
 * "Outros (1 bairro)" esconderia a informação sem economizar espaço. A soma
 * das linhas continua igual à da entrada.
 *
 * A API já devolve do bairro com mais coletivos para o com menos, com a linha
 * sem bairro (`null`) no fim; a ordem é mantida.
 */
export function linhasDeBairro(
  porBairro: DistribuicaoDoRelatorio["por_bairro"],
  limite: number = LIMITE_DE_BAIRROS,
): LinhaDoGrafico[] {
  const comNome = porBairro.filter((linha) => linha.bairro !== null);
  const semBairro = porBairro
    .filter((linha) => linha.bairro === null)
    .reduce((soma, linha) => soma + linha.total, 0);

  const cabem = comNome.length <= limite + 1 ? comNome : comNome.slice(0, limite);
  const restantes = comNome.slice(cabem.length);

  const linhas: LinhaDoGrafico[] = cabem.map(({ bairro, total }) => ({
    rotulo: bairro as string,
    total,
    tipo: "normal",
  }));

  if (restantes.length > 0) {
    linhas.push({
      rotulo: `Outros (${restantes.length} bairros)`,
      total: restantes.reduce((soma, linha) => soma + linha.total, 0),
      tipo: "outros",
    });
  }
  if (semBairro > 0) {
    linhas.push({ rotulo: "Bairro não informado", total: semBairro, tipo: "sem-informacao" });
  }
  return linhas;
}

/**
 * Todas as categorias, com "Sem categoria" no fim.
 *
 * São poucas, então nada é agrupado. Um coletivo pode estar em mais de uma
 * categoria, e por isso a soma das linhas pode passar do total.
 */
export function linhasDeCategoria(
  porCategoria: DistribuicaoDoRelatorio["por_categoria"],
): LinhaDoGrafico[] {
  const comNome: LinhaDoGrafico[] = [];
  let semCategoria = 0;
  for (const { nome, total } of porCategoria) {
    if (nome === null) semCategoria += total;
    else comNome.push({ rotulo: nome, total, tipo: "normal" });
  }
  if (semCategoria > 0) {
    comNome.push({ rotulo: "Sem categoria", total: semCategoria, tipo: "sem-informacao" });
  }
  return comNome;
}

const MESES_ABREVIADOS = [
  "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez",
];

const MESES_POR_EXTENSO = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

/**
 * `"2026-09"` → `{ mes: "set", ano: "2026" }`.
 *
 * Sem `Date` nem `Intl`: o mês já vem pronto da API, no fuso do projeto, e
 * passar por `Date` arriscaria trocar de mês na virada do fuso.
 */
export function rotuloDoMes(mes: string): { mes: string; ano: string } {
  const [ano, numero] = mes.split("-");
  return { mes: MESES_ABREVIADOS[Number(numero) - 1] ?? numero, ano };
}

/** `"2026-09"` → `"setembro de 2026"`, para o leitor de tela. */
export function mesPorExtenso(mes: string): string {
  const [ano, numero] = mes.split("-");
  return `${MESES_POR_EXTENSO[Number(numero) - 1] ?? numero} de ${ano}`;
}
