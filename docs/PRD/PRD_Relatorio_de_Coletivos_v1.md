# PRD — Relatório de coletivos da Área da equipe

30/11/2026 · Jean Macedo

## Contexto e objetivo

A rota `/equipe/relatorio` já existe e já é protegida: só abre para quem tem sessão de equipe no Django Admin (`is_staff`), pelo login feito no endereço do site (spike backend#24, frontend#77). Hoje ela mostra só a saudação. O backend do Relatório também já está pronto e mesclado na `staging` (backend#55, com #56 a #58): dois endpoints que devolvem **só contagens**.

Este PRD cobre a página inteira: cards de indicadores, gráficos de distribuição, filtros, estados de tela e a exportação em PDF pelo navegador.

**História:** como membro da equipe da Casa Paul Singer, quero ver em números e gráficos os dados dos coletivos cadastrados, para acompanhar a rede e apresentar resultados.

- **Card:** [Plataforma-Ecosol/ecosol-frontend#66](https://github.com/Plataforma-Ecosol/ecosol-frontend/issues/66), "[Área da equipe] Relatório de coletivos com gráficos · 13 pts"
- **Sub-issues:** #67 (página e cards), #68 (gráficos), #69 (filtros), #70 (estados e testes) e uma nova, "[Área da equipe] Relatório: exportar em PDF · 2 pts" (ver "Pendências no quadro")
- **Requisito / HU:** RF20 / HU21 (cenários 1 a 7), na [especificação de requisitos](https://github.com/Plataforma-Ecosol/ecosol-docs/blob/main/docs/especificacao-requisitos/historias-de-usuario.md#hu21)
- **Release:** R3 · Área da equipe e Saiba mais
- **Escopo:** frontend Next.js, mais um ajuste pequeno no backend (filtros nos indicadores), em card e branch próprios.
- **Ponto de partida:** a `staging` com o frontend#77 (rota `/equipe/relatorio`) e o backend#55 já mesclados.

### O que a API já entrega

| Rota | Devolve | Filtros |
| --- | --- | --- |
| `GET /api/equipe/relatorio/indicadores/` | `total_coletivos`, `por_situacao` (sempre as 3 situações, com `slug`, `nome` e `total`), `aptidao` (`minimo_de_pessoas`, `aptos`, `nao_aptos`) e `total_membros` | **Nenhum hoje** (ver "Pré-requisito no backend") |
| `GET /api/equipe/relatorio/distribuicao/` | `total`, `por_bairro`, `por_categoria` e `por_mes` | `de`, `ate` (AAAA-MM-DD, pela data do cadastro, `criado_em`) e `situacao` (`regular`, `em_transicao`, `encerrado`). Valor inválido → `400` |

Nos dois, sem sessão de equipe a resposta é `403`, e toda resposta sai sem cache. O contrato completo está no README do backend, seção "API da equipe".

## Decisões

- **Os filtros valem para os cards e para os gráficos.** É o que pede a HU21 (cenário 3). O endpoint de indicadores passa a aceitar os mesmos `de`, `ate` e `situacao` da distribuição (ver "Pré-requisito no backend"). Com `situacao` filtrada, o card "Por situação" mostra a situação escolhida com o total e as outras com zero. É o resultado honesto do filtro, sem regra especial.
- **Aptidão com o mínimo vindo da API.** O card diz "Com pelo menos N pessoas cadastradas", com o N lido de `aptidao.minimo_de_pessoas`, nunca escrito no código. A regra oficial da Casa Azul (todos os membros com todas as etapas de formação) ainda não existe no backend. Por isso o card leva uma nota curta: "Indicador provisório: ainda não considera as etapas de formação." Quando a regra mudar, o texto do card muda, mas a página não quebra.
- **Gráficos sem biblioteca.** Barras horizontais em HTML (uma `div` com largura em %) e colunas em SVG, todos componentes de servidor. Motivos, que vão também para o PR:
  - zero dependência nova e zero JavaScript no navegador para desenhar os gráficos;
  - a página continua inteira renderizada no servidor, como as outras;
  - os valores ficam escritos em cada barra, o que atende o "sem depender só da cor" do #68;
  - testes no Vitest/jsdom sem mock (o Recharts, por exemplo, precisaria de `ResizeObserver` falso, porque o `ResponsiveContainer` não mede tamanho no jsdom);
  - HTML e SVG saem nítidos na impressão, o que sustenta o "Exportar PDF".

  O que fica de fora em troca: tooltip estilizado (fica o tooltip nativo do `<title>` no SVG) e animação. Para três gráficos de contagem, nenhum dos dois faz falta. Se um dia entrar um gráfico que exija interação de verdade, a decisão é revista.
- **Bairros: os 10 primeiros e "Outros".** Niterói tem cerca de 50 bairros, e um gráfico com todos fica ilegível no celular. Aparecem os 10 bairros com mais coletivos, e os demais viram uma barra "Outros (N bairros)". Se sobrar um bairro só, ele aparece com o próprio nome, porque "Outros (1 bairro)" esconde informação sem economizar espaço. A linha sem bairro vira "Bairro não informado" e fica sempre por último. A soma das barras continua igual ao total.
- **Categorias: todas.** São poucas. A linha sem categoria vira "Sem categoria", por último. A legenda avisa que um coletivo pode estar em mais de uma categoria, por isso a soma passa do total.
- **Cadastros por mês: colunas.** O mês com mais cadastros fica em dourado. O valor está escrito em cada coluna, então a cor é só um destaque, não a única informação. Mês com zero mostra o "0" na linha de base, sem coluna.
- **Filtros na URL, num formulário GET.** `?de=AAAA-MM-DD&ate=AAAA-MM-DD&situacao=regular`, como os filtros da agenda. Funciona sem JavaScript, e o link filtrado pode ser enviado para a equipe (HU21, cenário 3). A página lê os `searchParams` no servidor.
- **Atalhos de período: Todo o período, Últimos 12 meses, Últimos 6 meses e Último mês.** São links que preenchem `de` e `ate`, mantendo a `situacao`. As datas continuam editáveis nos campos. Ao abrir a página sem parâmetros, vale "Todo o período", e os cards mostram a rede inteira.
- **Opções de situação vindas da API.** O `<select>` usa o `por_situacao` dos indicadores (`slug` e `nome`). O frontend só guarda a lista dos três slugs aceitos, para descartar valor adulterado na URL antes de chamar a API (mesma ideia do `dataDoFiltro` da agenda).
- **O menu já existe.** O critério "link para o Relatório no menu da Área da equipe" (#67) é atendido pelo item "Relatório" do menu lateral do Admin (Unfold), já configurado em `config/settings.py` do backend. Na página, fica só o link "Voltar ao Admin". O "Sair" continua sendo o do Admin.
- **Exportar PDF pelo navegador.** Um botão chama `window.print()`, e um CSS de impressão deixa a página pronta para "Salvar como PDF". Nada de gerar PDF no servidor (Puppeteer ou `@react-pdf` pesam na Vercel e obrigariam a desenhar os gráficos uma segunda vez).
- **Uma branch só para as sub-issues do frontend, um commit por sub-issue** (ver "Requisitos de implementação").

## Pré-requisito no backend

**Card novo no quadro do backend:** "[Backend] Relatório: filtros nos indicadores gerais · 1 pt", em branch própria no `ecosol-backend`, criada pelo desenvolvedor a partir da `staging`. Precisa estar mesclado antes do commit dos filtros (#69) ser conferido na homologação.

- `rede/views_equipe.py`: a `IndicadoresGeraisView` passa a fazer o mesmo que a `DistribuicaoDosColetivosView`:
  ```python
  def get(self, request):
      filtro = FiltroDoRelatorio(request.query_params, queryset=Coletivo.objects.all())
      if not filtro.is_valid():
          raise translate_validation(filtro.errors)
      return Response(indicadores_gerais(filtro.qs))
  ```
  Docstring atualizada: sai o "Sem filtros: são os números da rede inteira".
- `rede/relatorio.py`: nada muda. `indicadores_gerais` já recebe um queryset, e `total_membros` já conta só as pessoas dos coletivos recebidos (`coletivo__in`). `por_situacao` continua devolvendo sempre as três situações, então o `<select>` do frontend nunca fica sem opção.
- `README.md`, seção "Relatório: indicadores gerais": troca "Não tem parâmetros" por "Aceita os mesmos parâmetros da distribuição (`de`, `ate`, `situacao`), com as mesmas regras", e acrescenta que, sem parâmetros, os números são da rede inteira.
- Testes em `tests/test_relatorio_indicadores.py`:
  - `de` e `ate` recortam `total_coletivos`, a aptidão e `total_membros`;
  - `situacao=regular` deixa as outras duas com `total: 0` em `por_situacao`, e as três continuam na resposta;
  - data inválida e situação fora da lista respondem `400`, com o nome do parâmetro;
  - sem parâmetros, a resposta é a mesma de hoje (os testes atuais continuam passando sem mudança).

## Onde mora o quê

### `src/tipos/api.ts`

```ts
/** Os mesmos valores de `Coletivo.Situacao` no backend. */
export type SlugDaSituacao = "regular" | "em_transicao" | "encerrado";

export type FiltrosDoRelatorio = {
  de?: string; // AAAA-MM-DD
  ate?: string; // AAAA-MM-DD
  situacao?: SlugDaSituacao;
};

export type IndicadoresDoRelatorio = {
  total_coletivos: number;
  por_situacao: { slug: SlugDaSituacao; nome: string; total: number }[];
  aptidao: { minimo_de_pessoas: number; aptos: number; nao_aptos: number };
  total_membros: number;
};

export type DistribuicaoDoRelatorio = {
  total: number;
  por_bairro: { bairro: string | null; total: number }[];
  por_categoria: { id: number | null; nome: string | null; slug: string | null; total: number }[];
  por_mes: { mes: string; total: number }[]; // mes: AAAA-MM
};
```

### `src/lib/api.ts` (seção "Equipe")

A lógica de `buscarUsuarioDaEquipe` (repassar só o `sessionid`, `cache: "no-store"`, `401`/`403` → `null`, outro erro → `ErroDaApi`) vira uma função privada, usada pelas três chamadas:

```ts
async function buscarDaEquipe<T>(
  caminho: string,
  descricao: string, // vai na mensagem do ErroDaApi
  parametros: Parametros = {},
): Promise<T | null>;

export function buscarUsuarioDaEquipe(): Promise<UsuarioDaEquipe | null>;
export function buscarIndicadoresDoRelatorio(f: FiltrosDoRelatorio): Promise<IndicadoresDoRelatorio | null>;
export function buscarDistribuicaoDoRelatorio(f: FiltrosDoRelatorio): Promise<DistribuicaoDoRelatorio | null>;
```

- `buscarUsuarioDaEquipe` mantém o mesmo comportamento, e os testes atuais de `api.equipe.test.ts` continuam passando sem mudança. É a prova de que a refatoração não mudou nada.
- Continua sem usar `buscar()`, que guarda resposta em cache.
- Os filtros passam por `montarUrl`, que já descarta parâmetro vazio.

### `src/lib/equipe.ts`

- Nova função `urlDoLogin(voltarPara: string): string`, extraída de `exigirEquipe`, para a página também mandar ao login quando a sessão expira entre uma chamada e outra.
- `voltarPara` passa a levar a query: quem abre um link filtrado sem sessão volta ao mesmo link filtrado depois do login.

### `src/lib/relatorio.ts` (novo)

Funções puras, sem JSX e sem `fetch`, todas testadas:

```ts
export const SITUACOES: readonly SlugDaSituacao[] = ["regular", "em_transicao", "encerrado"];

/** Lê e limpa os searchParams. Data inválida ou situação fora da lista é ignorada. */
export function filtrosDoRelatorio(p: ParametrosDaRota): FiltrosDoRelatorio;

export function temFiltro(f: FiltrosDoRelatorio): boolean;

/** "Todo o período", "Últimos 12 meses", "Últimos 6 meses", "Último mês". */
export function atalhosDePeriodo(hoje: string): { rotulo: string; de?: string; ate?: string }[];

/** O dia de hoje em São Paulo, AAAA-MM-DD. */
export function hojeEmSaoPaulo(agora?: Date): string;

/** Os 10 primeiros bairros, "Outros (N bairros)" e "Bairro não informado". */
export function linhasDeBairro(
  por_bairro: DistribuicaoDoRelatorio["por_bairro"],
  limite?: number, // padrão 10
): LinhaDoGrafico[];

/** Todas as categorias, com "Sem categoria" no fim. */
export function linhasDeCategoria(por_categoria: DistribuicaoDoRelatorio["por_categoria"]): LinhaDoGrafico[];

/** "2026-09" → { mes: "set", ano: "2026" }. */
export function rotuloDoMes(mes: string): { mes: string; ano: string };

/** "Cadastrados de 01/06/2026 a 30/11/2026 · Situação: Regular", ou "Todos os coletivos cadastrados". */
export function descricaoDoRecorte(f: FiltrosDoRelatorio, situacoes: IndicadoresDoRelatorio["por_situacao"]): string;

export type LinhaDoGrafico = {
  rotulo: string;
  total: number;
  tipo: "normal" | "outros" | "sem-informacao";
};
```

Regras que os testes fixam:

- **Atalhos:** `ate` é hoje, e `de` é o mesmo dia N meses antes. Quando esse dia não existe, vale o último dia do mês (31/03 menos 1 mês dá 28/02, ou 29/02 em ano bissexto). "Todo o período" não tem `de` nem `ate`.
- **`de` depois de `ate`:** as duas datas são trocadas de lugar. Quem digitou invertido quer o período entre elas.
- **Situação:** só os três slugs de `SITUACOES`. Qualquer outro valor é ignorado, sem chamar a API com ele.

### `src/componentes/relatorio/` (novo)

Componentes que recebem os dados prontos por props, para serem testados sem simular a API. Só o botão do PDF é cliente.

- **`CartoesDeIndicadores.tsx`:** quatro cards, numa grade de 2 colunas no celular e 4 a partir do `md`:
  - "Coletivos cadastrados": `total_coletivos`;
  - "Membros cadastrados": `total_membros`;
  - "Com pelo menos N pessoas cadastradas": `aptos` "de" `total_coletivos`, com a nota de indicador provisório;
  - "Por situação": as três situações, cada uma com o seu total.

  Números com `toLocaleString("pt-BR")`, `tabular-nums` e a fonte dos títulos, como o `NumerosDaRede`. Fundo `bg-bege` ou `bg-dourado-50`, texto em `text-azul`.
- **`GraficoDeBarras.tsx`:** genérico, usado por bairro e por categoria. Recebe `titulo`, `nota` e `linhas: LinhaDoGrafico[]`.
  - `<figure>` com `<figcaption>` (título e nota);
  - `<ul>` com um `<li>` por linha: rótulo, barra e valor. A barra é `aria-hidden`, e o leitor de tela lê "Centro: 9 coletivos";
  - largura da barra = `total / maior total × 100%`, com mínimo visível para total acima de zero;
  - cores: `normal` em `bg-azul`, `outros` em `bg-dourado`, `sem-informacao` em cinza neutro, com o rótulo em `text-texto/70`;
  - no celular, a coluna do rótulo encolhe e o texto quebra linha em vez de cortar.
- **`GraficoPorMes.tsx`:** colunas em SVG, com `viewBox` calculado pelo número de meses.
  - `role="img"` e `aria-label` com o resumo ("Cadastros por mês, de dezembro de 2025 a novembro de 2026");
  - uma tabela `sr-only` com mês e total, para o leitor de tela;
  - `<title>` em cada coluna ("set/2026: 7"), que vira o tooltip nativo;
  - rótulo do mês embaixo de cada coluna e o ano embaixo da primeira e de cada janeiro;
  - coluna em `azul`, o(s) mês(es) de maior total em `dourado`, e uma linha de legenda dizendo isso;
  - até 12 meses cabem em 360 px. Acima disso, o bloco ganha `overflow-x-auto`, com largura mínima por coluna, em vez de espremer os rótulos.
- **`FiltrosDoRelatorio.tsx`:**
  - os atalhos como `<Link>`, com o ativo marcado por `aria-current="true"` e estilo cheio. O atalho fica ativo quando `de` e `ate` da URL batem exatamente com os dele;
  - um `Form` do `next/form`, com `action="/equipe/relatorio"`: `<input type="date" name="de">`, `<input type="date" name="ate">`, `<select name="situacao">` (primeira opção "Todas as situações", com valor vazio) e o botão "Aplicar";
  - o link "Limpar filtros", só quando `temFiltro`;
  - logo abaixo, a linha do `descricaoDoRecorte`.
- **`BotaoExportarPdf.tsx`** (`"use client"`): botão "Exportar PDF", com ícone do `lucide-react`, que chama `window.print()`. Do lado, o texto curto: "Na janela que abrir, escolha Salvar como PDF."

### `src/app/equipe/relatorio/page.tsx`

```tsx
type Props = { searchParams: Promise<ParametrosDaRota> };

export default async function RelatorioDaEquipe({ searchParams }: Props) {
  const filtros = filtrosDoRelatorio(await searchParams);
  const voltarPara = `/equipe/relatorio${comParametros({}, filtros)}`;

  const [usuario, indicadores, distribuicao] = await Promise.all([
    exigirEquipe(voltarPara),
    buscarIndicadoresDoRelatorio(filtros),
    buscarDistribuicaoDoRelatorio(filtros),
  ]);
  // Sessão expirou entre uma chamada e outra.
  if (!indicadores || !distribuicao) redirect(urlDoLogin(voltarPara));
  ...
}
```

- As três chamadas em paralelo. Com o Render acordando, esperar uma de cada vez triplicaria a espera.
- Os metadados atuais continuam (`robots: { index: false, follow: false }`).
- `comParametros` (em `lib/consulta.ts`) já monta o `?...` descartando valor vazio, e devolve `""` sem filtro. Os atalhos e o "Limpar filtros" usam a mesma função.

Layout:

```
┌─────────────────────────────────────────────────────────────┐
│ Relatório da equipe (h1)                  Voltar ao Admin → │
│ Olá, Jean.                                  [Exportar PDF]  │
├─────────────────────────────────────────────────────────────┤
│ (Todo o período) (12 meses) (6 meses) (Último mês)          │
│ De [__/__/____]  até [__/__/____]  [Situação ▾]  [Aplicar]  │
│ Cadastrados de 01/06/2026 a 30/11/2026 · Limpar filtros     │
├──────────────┬──────────────┬──────────────┬────────────────┤
│ Coletivos    │ Membros      │ Com 3+       │ Por situação   │
│ 48           │ 214          │ 31 de 48     │ Regular 39 ... │
├──────────────┴──────────────┴──────────────┴────────────────┤
│ Coletivos por bairro (h2)      barras horizontais           │
├─────────────────────────────────────────────────────────────┤
│ Coletivos por categoria (h2)   barras horizontais           │
├─────────────────────────────────────────────────────────────┤
│ Cadastros por mês (h2)         colunas em SVG               │
└─────────────────────────────────────────────────────────────┘
```

**Sem dados** (`indicadores.total_coletivos === 0`): os filtros continuam na tela, e cards e gráficos dão lugar a uma mensagem (HU21, cenário 4):

- sem filtro: "Ainda não há coletivos cadastrados.", com o link "Cadastrar coletivo no Admin" (`/admin/rede/coletivo/add/`);
- com filtro: "Nenhum coletivo cadastrado com esse filtro.", com o link "Limpar filtros".

### `src/app/equipe/relatorio/loading.tsx` (novo)

- esqueleto dos quatro cards e dos três blocos, com `animate-pulse` e `motion-reduce:animate-none`;
- `role="status"`, com o texto "Carregando o relatório…" e "Se o servidor estava parado, isso pode levar cerca de 1 minuto.";
- aparece também ao trocar de filtro, porque é uma navegação nova.

### `src/app/equipe/error.tsx` (novo)

Fronteira de erro da Área da equipe inteira, para valer também nas próximas páginas de `/equipe`. É cliente, como exige o Next.

- título "Não foi possível carregar o relatório";
- texto: "O servidor pode estar iniciando, o que leva cerca de 1 minuto na homologação. Tente de novo em instantes.";
- botão "Tentar de novo", que chama `retry()`. No Next 16.3, `retry()` busca os dados de novo e renderiza outra vez. O `reset()` só limpa o erro, sem buscar de novo, e com o servidor acordando a página continuaria quebrada (ver `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/error.md`);
- link "Voltar ao Admin";
- **a mensagem do erro não vai para a tela**, pelo mesmo motivo do `error.tsx` da raiz: ela pode carregar a URL interna da API.

### Impressão (`layout.tsx` e componentes do Relatório)

Com as variantes `print:` do Tailwind:

- **`layout.tsx`:** o cabeçalho, o rodapé e o link "Pular para o conteúdo" ganham `print:hidden`. Vale para todas as páginas do site, o que também melhora a impressão das páginas públicas.
- **Relatório:** filtros, atalhos, "Voltar ao Admin" e o botão do PDF ganham `print:hidden`.
- **Cabeçalho só na impressão** (`hidden print:block`): "Relatório de coletivos · Plataforma ES Niterói", a linha do `descricaoDoRecorte` e "Gerado em 30/11/2026 às 21h40". A data e a hora são as do servidor no momento da página, no fuso de São Paulo, formatadas com as funções de `lib/datas.ts`.
- **Cores na impressão:** o contêiner do Relatório leva `[print-color-adjust:exact]`. Sem isso, o navegador descarta as cores de fundo, e as barras (que são `div` com fundo) somem do PDF.
- **Quebra de página:** cada card e cada gráfico com `break-inside-avoid`. Os cards ficam em 4 colunas (`print:grid-cols-4`).
- **Folha:** A4 retrato. Conferir no Chrome e no Firefox.

## Requisitos de implementação

Uma branch só para as sub-issues do frontend, criada pelo desenvolvedor a partir da `staging` (sugestão: `feat/relatorio-coletivos`). Um commit por sub-issue, cada um com os seus testes, para o CI ficar verde em todos. Commits aprovados pelo desenvolvedor, um a um.

| # | Commit (sugestão) | Sub-issue | Conteúdo |
| --- | --- | --- | --- |
| 1 | `docs(prd): PRD do Relatório de coletivos` | #66 | Este arquivo |
| 2 | `feat(relatorio): cliente da API e cards de indicadores` | #67 | Tipos, `buscarDaEquipe` e as duas funções novas em `lib/api.ts`, `urlDoLogin`, `CartoesDeIndicadores`, página com os cards e o link "Voltar ao Admin" |
| 3 | `feat(relatorio): gráficos de distribuição` | #68 | `linhasDeBairro`, `linhasDeCategoria`, `rotuloDoMes`, `GraficoDeBarras`, `GraficoPorMes` |
| 4 | `feat(relatorio): filtros de período e situação` | #69 | `filtrosDoRelatorio`, `atalhosDePeriodo`, `descricaoDoRecorte`, `FiltrosDoRelatorio`, `voltarPara` com a query |
| 5 | `feat(relatorio): estados de carregando, erro e sem dados` | #70 | `loading.tsx`, `equipe/error.tsx`, mensagens de sem dados |
| 6 | `feat(relatorio): exportar em PDF pela impressão` | nova | `BotaoExportarPdf`, classes `print:` e cabeçalho de impressão |

Depois dos commits:

1. `npm run lint`, `npm run typecheck`, `npm test` e `npm run build` verdes. No build, `/equipe/relatorio` deve aparecer como dinâmica (ƒ).
2. Conferir à mão, no `npm run start` com o backend local e um usuário staff:
   - sem sessão, `/equipe/relatorio?situacao=regular` leva ao login e volta ao mesmo endereço filtrado;
   - usuário sem `is_staff` também vai para o login;
   - cada atalho, as datas digitadas, a situação e "Limpar filtros", com cards e gráficos mudando juntos;
   - `?de=2026-13-01`, `?situacao=xyz` e `?de=2026-11-30&ate=2026-01-01` não quebram a página;
   - um filtro sem resultado mostra a mensagem, e não gráficos vazios;
   - backend desligado: aparece o `error.tsx` da equipe, e "Tentar de novo" funciona depois de religar;
   - 360 px e desktop;
   - "Exportar PDF" no Chrome e no Firefox: sem cabeçalho e rodapé do site, com as barras coloridas e nenhum gráfico cortado entre páginas.
3. Abrir o PR para a `staging` com o template, com uma linha `Closes #N` para cada sub-issue e outra para o #66, que não fecha sozinho quando as sub-issues fecham. Mover os cards para Code Review.

## Testes

- **`lib/relatorio.test.ts`:**
  - `SITUACOES` é exatamente `regular`, `em_transicao` e `encerrado`. É a guarda contra divergir de `Coletivo.Situacao` no backend;
  - `filtrosDoRelatorio`: datas válidas passam; data em outro formato, data inexistente (`2026-02-30`) e situação fora da lista são descartadas; parâmetro repetido usa o primeiro; `de` depois de `ate` troca as duas;
  - `atalhosDePeriodo("2026-11-30")`: 12 meses vai de `2025-11-30` a `2026-11-30`, 6 meses de `2026-05-30`, 1 mês de `2026-10-30`; com hoje em `2026-03-31`, 1 mês dá `2026-02-28`; "Todo o período" sem datas;
  - `hojeEmSaoPaulo`: às 23h30 de 30/11 em São Paulo (02h30 de 01/12 em UTC), devolve `2026-11-30`;
  - `linhasDeBairro`: 12 bairros dão 10 e "Outros (2 bairros)"; 11 bairros dão os 11 pelo nome; a linha `null` vira "Bairro não informado", por último; a soma dos totais é igual à soma da entrada;
  - `linhasDeCategoria`: a linha nula vira "Sem categoria", por último;
  - `rotuloDoMes("2026-09")` é `{ mes: "set", ano: "2026" }`;
  - `descricaoDoRecorte` com e sem cada filtro, usando o `nome` vindo da API para a situação.
- **`lib/api.equipe.test.ts`:** os casos atuais sem mudança, e para as duas funções novas:
  - repassa só o `sessionid`, com `cache: "no-store"`;
  - leva `de`, `ate` e `situacao` na URL, e não leva filtro vazio;
  - `403` e `401` → `null`; `500` → `ErroDaApi`;
  - sem o cookie, devolve `null` sem chamar a API.
- **Componentes:**
  - `CartoesDeIndicadores`: os quatro valores; o texto do card de aptidão usa o `minimo_de_pessoas` recebido (com 5, aparece "pelo menos 5"); singular e plural ("1 coletivo");
  - `GraficoDeBarras`: um item de lista por linha, com rótulo e valor legíveis; barra `aria-hidden`; a maior linha com 100% de largura; classes de "outros" e "sem informação";
  - `GraficoPorMes`: uma coluna por mês com total acima de zero; mês com zero sem `rect`; mês de maior total com a cor de destaque (e todos eles, em caso de empate); tabela `sr-only` com todos os meses; `aria-label` com o primeiro e o último mês;
  - `FiltrosDoRelatorio`: os campos com os valores da URL; o `<select>` com as opções recebidas; o atalho ativo com `aria-current`; "Limpar filtros" só com filtro; os links dos atalhos mantêm a `situacao`;
  - `BotaoExportarPdf`: o clique chama `window.print` (mock).
- **`app/equipe/relatorio/page.test.tsx`** (com `lib/api` e `lib/equipe` simulados):
  - os filtros da URL chegam limpos às duas funções da API;
  - com dados, mostra os cards e os três gráficos;
  - com `total_coletivos: 0`, mostra a mensagem certa com e sem filtro, e nenhum gráfico;
  - se a API devolver `null`, redireciona para o login com o endereço filtrado.
- **`app/equipe/error.test.tsx`:** o botão chama `retry`, e a mensagem do erro não aparece na tela.
- **Regressão de LGPD:** nenhum teste muda. A página só recebe contagens.

## Acessibilidade e celular

- Um `h1`, e um `h2` por gráfico. Os cards formam uma lista, com o rótulo e o número juntos para o leitor de tela.
- Nenhum gráfico depende só da cor: os valores estão escritos, e o destaque em dourado é explicado na legenda.
- Campos de data e situação com `<label>` visível. Alvos de toque de pelo menos 44 px nos atalhos e nos botões.
- Em 360 px: cards em 2 colunas, filtros empilhados, barras com o rótulo quebrando linha, sem rolagem horizontal na página (só dentro do gráfico de meses, se houver mais de 12).
- Sem JavaScript, tudo funciona, menos o botão "Exportar PDF". Nesse caso, o Ctrl+P do navegador dá o mesmo resultado.
- Contraste: texto sobre `bege` e `dourado-50` em `text-texto` ou `text-azul`.

## LGPD

- As respostas da API do Relatório só têm contagens (HU21, cenário 5), e a página não pede nada além disso.
- A página nunca entra no buscador (`robots` já configurado) e nunca é guardada em cache: a API responde com `no-store`, e o `fetch` usa `cache: "no-store"`.
- O PDF exportado só tem números agregados. Mesmo assim, ele sai do sistema: os membros da equipe precisam tratar o arquivo como material interno.

## Critérios de aceite

Os do card e das sub-issues:

- [ ] Página acessível só para membros da equipe logados
- [ ] Cards com total de coletivos, por situação, aptos e não aptos, e total de membros
- [ ] Link para o Relatório no menu da Área da equipe (já atendido pelo item do Admin)
- [ ] Gráficos por bairro, por categoria e de cadastros por mês, com dados da API
- [ ] Escolha da solução de gráficos justificada no PR
- [ ] Cores da paleta do projeto, e cada gráfico com título e valores legíveis sem depender só da cor
- [ ] Filtros de período e de situação, refletidos na URL
- [ ] Indicadores e gráficos atualizam juntos
- [ ] Estados de carregando, erro (API dormindo no Render) e sem dados
- [ ] Testes Vitest dos componentes de indicadores, gráficos e filtros
- [ ] Funciona em celular e desktop

E os deste PRD:

- [ ] Endpoint de indicadores com filtros, mesclado no backend
- [ ] Texto do card de aptidão com o mínimo vindo da API e a nota de indicador provisório
- [ ] Bairros agrupados em 10 mais "Outros", com a soma igual ao total
- [ ] Atalhos de 12, 6 e 1 mês, e "Todo o período" como padrão
- [ ] Filtro inválido na URL não quebra a página
- [ ] Login devolve ao endereço filtrado
- [ ] "Exportar PDF" gera um PDF sem cabeçalho e rodapé do site, com as cores e com o recorte e a data impressos
- [ ] Lint, typecheck, testes, `next build` e build do Docker verdes

## Fora do escopo

- **Gráficos socioeconômicos e raciais:** dependem do spike backend#30 (dado sensível).
- **Novos gráficos** (tamanho dos coletivos, completude do cadastro, tempo de existência, formalização, eventos): ideias para um card futuro, cada uma exigindo ampliar a API.
- **PDF gerado no servidor**, com layout próprio.
- **Aptidão pelas etapas de formação:** card próprio no backend. Quando entrar, muda só o texto do card de aptidão.
- **Permissões por papel:** spike backend#31. Por enquanto, "equipe" é `is_staff`.
- **O `error.tsx` da raiz**, que usa `reset()` e por isso não busca os dados de novo quando a API volta. Vale um card de bug separado, para trocar por `retry()`.

## Riscos

- **Frontend publicado antes do backend.** O DRF ignora parâmetro que não conhece, então os cards apareceriam com a rede inteira enquanto os gráficos já estariam filtrados. Não quebra nada, mas engana. Por isso o backend é mesclado primeiro.
- **Render acordando.** A primeira abertura pode levar cerca de 1 minuto e, às vezes, estourar o tempo. O `loading.tsx` avisa, e o `retry()` resolve sem recarregar a página.
- **Impressão diferente entre navegadores.** Margens e quebras de página variam. O `break-inside-avoid` e o teste manual no Chrome e no Firefox reduzem o risco, mas não garantem um PDF idêntico nos dois.
- **Muitos meses no gráfico.** Com o tempo, "Todo o período" passa de 12 meses. A rolagem horizontal do bloco resolve por enquanto. Quando passar de 24 meses, vale agrupar por trimestre.

## Pendências no quadro

- [ ] Criar no backend o card "[Backend] Relatório: filtros nos indicadores gerais · 1 pt" (R3), ligado ao #66 como dependência.
- [ ] Criar a sub-issue "[Área da equipe] Relatório: exportar em PDF · 2 pts" no #66, e atualizar os pontos do #66 de 13 para 15.
- [ ] No #67, marcar o critério do menu como atendido, com uma nota apontando para o item "Relatório" do Admin.
- [ ] No #68, trocar "Biblioteca de gráficos escolhida e justificada" por "Solução de gráficos escolhida e justificada".
- [ ] Preencher "Requisito / HU" do #66 e das sub-issues com RF20 / HU21.
