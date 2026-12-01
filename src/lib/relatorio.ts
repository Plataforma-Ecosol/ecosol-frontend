/**
 * As regras do Relatório da equipe que não são HTML: os filtros da URL, o
 * agrupamento dos gráficos e os rótulos dos meses.
 *
 * Funções puras, sem JSX e sem `fetch`, para cada regra ser testada sozinha.
 * Ver `docs/PRD/PRD_Relatorio_de_Coletivos_v1.md`.
 */
import { primeiro, type ParametrosDaRota } from "@/lib/consulta";
import { dataDoFiltro } from "@/lib/filtros";
import type {
  DistribuicaoDoRelatorio,
  FiltrosDoRelatorio,
  IndicadoresDoRelatorio,
  SlugDaSituacao,
} from "@/tipos/api";

// --- Filtros ----------------------------------------------------------------

/**
 * As situações que a API aceita, os mesmos valores de `Coletivo.Situacao`.
 *
 * Os nomes ("Regular", "Em transição") vêm da API, em `por_situacao`. Esta
 * lista só existe para descartar um valor adulterado na URL antes de chamar a
 * API, que responderia 400 e derrubaria a página.
 */
export const SITUACOES: readonly SlugDaSituacao[] = ["regular", "em_transicao", "encerrado"];

function ehSituacao(valor: string | undefined): valor is SlugDaSituacao {
  return (SITUACOES as readonly string[]).includes(valor ?? "");
}

/**
 * Lê e limpa os `searchParams` da página.
 *
 * Data fora de AAAA-MM-DD ou inexistente, e situação fora da lista, são
 * ignoradas, como o `dataDoFiltro` da agenda: uma URL adulterada não vira
 * página de erro. Com `de` depois de `ate`, as duas trocam de lugar: quem
 * digitou invertido quer o período entre elas.
 */
export function filtrosDoRelatorio(parametros: ParametrosDaRota): FiltrosDoRelatorio {
  let de = dataDoFiltro(parametros.de);
  let ate = dataDoFiltro(parametros.ate);
  if (de && ate && de > ate) [de, ate] = [ate, de];

  const situacao = primeiro(parametros.situacao);

  const filtros: FiltrosDoRelatorio = {};
  if (de) filtros.de = de;
  if (ate) filtros.ate = ate;
  if (ehSituacao(situacao)) filtros.situacao = situacao;
  return filtros;
}

export function temFiltro(filtros: FiltrosDoRelatorio): boolean {
  return Boolean(filtros.de || filtros.ate || filtros.situacao);
}

const DIA_EM_SAO_PAULO = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * O dia de hoje em São Paulo, AAAA-MM-DD.
 *
 * Com o fuso declarado: o servidor roda em UTC, e às 23h30 de Niterói ele já
 * estaria no dia seguinte.
 */
export function hojeEmSaoPaulo(agora: Date = new Date()): string {
  return DIA_EM_SAO_PAULO.format(agora);
}

/**
 * O mesmo dia, `meses` meses antes. Quando o dia não existe no mês de
 * destino, vale o último dia dele: 31/03 menos 1 mês dá 28/02 (29/02 em ano
 * bissexto).
 */
function mesesAntes(dia: string, meses: number): string {
  const [ano, mes, numero] = dia.split("-").map(Number);
  const indice = ano * 12 + (mes - 1) - meses;
  const anoDestino = Math.floor(indice / 12);
  const mesDestino = (indice % 12) + 1;
  const ultimoDia = new Date(Date.UTC(anoDestino, mesDestino, 0)).getUTCDate();
  const dd = Math.min(numero, ultimoDia);
  return `${String(anoDestino).padStart(4, "0")}-${String(mesDestino).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
}

export type AtalhoDePeriodo = { rotulo: string; de?: string; ate?: string };

/**
 * Os atalhos de período: "Todo o período", "Últimos 12 meses", "Últimos 6
 * meses" e "Último mês". `ate` é hoje, e `de` é o mesmo dia N meses antes.
 * "Todo o período" não tem datas: é o padrão da página.
 */
export function atalhosDePeriodo(hoje: string): AtalhoDePeriodo[] {
  return [
    { rotulo: "Todo o período" },
    { rotulo: "Últimos 12 meses", de: mesesAntes(hoje, 12), ate: hoje },
    { rotulo: "Últimos 6 meses", de: mesesAntes(hoje, 6), ate: hoje },
    { rotulo: "Último mês", de: mesesAntes(hoje, 1), ate: hoje },
  ];
}

/** `2026-06-01` → `01/06/2026`, sem passar por fuso horário. */
function dataNaTela(iso: string): string {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

/**
 * O recorte em uma frase, para a tela e para o cabeçalho do PDF:
 * "Cadastrados de 01/06/2026 a 30/11/2026 · Situação: Regular", ou "Todos os
 * coletivos cadastrados". O nome da situação vem da API.
 */
export function descricaoDoRecorte(
  filtros: FiltrosDoRelatorio,
  situacoes: IndicadoresDoRelatorio["por_situacao"],
): string {
  const { de, ate, situacao } = filtros;
  let periodo = "Todos os coletivos cadastrados";
  if (de && ate) periodo = `Cadastrados de ${dataNaTela(de)} a ${dataNaTela(ate)}`;
  else if (de) periodo = `Cadastrados a partir de ${dataNaTela(de)}`;
  else if (ate) periodo = `Cadastrados até ${dataNaTela(ate)}`;

  if (!situacao) return periodo;
  const nome = situacoes.find((linha) => linha.slug === situacao)?.nome ?? situacao;
  return `${periodo} · Situação: ${nome}`;
}

// --- Gráficos ---------------------------------------------------------------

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
