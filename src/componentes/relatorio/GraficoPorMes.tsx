/**
 * Cadastros por mês, em colunas SVG, desenhadas no servidor.
 *
 * O valor fica escrito em cima de cada coluna; o dourado do mês de maior total
 * é destaque, explicado na legenda, e não a única informação. Para o leitor de
 * tela, o SVG é uma imagem com resumo (`role="img"`), e os números vão numa
 * tabela escondida da tela (`sr-only`). Cada coluna tem um `<title>`, que vira o tooltip nativo.
 *
 * Até 12 meses cabem em 360 px. Acima disso o bloco rola na horizontal, com
 * largura mínima por coluna, em vez de espremer os rótulos.
 */
import { mesPorExtenso, rotuloDoMes } from "@/lib/relatorio";
import type { DistribuicaoDoRelatorio } from "@/tipos/api";

/** Largura de cada coluna na unidade do `viewBox`, com o respiro entre elas. */
const COLUNA = 32;
const LARGURA_DA_BARRA = 22;
/** Espaço para o número em cima da coluna mais alta. */
const TOPO = 18;
const ALTURA_DAS_BARRAS = 120;
/** Espaço para o mês e o ano embaixo da linha de base. */
const RODAPE = 34;
/** Até este número de meses, o gráfico cabe na largura do celular. */
const MESES_SEM_ROLAGEM = 12;

export function GraficoPorMes({
  porMes,
}: {
  porMes: DistribuicaoDoRelatorio["por_mes"];
}) {
  if (porMes.length === 0) return null;

  const maior = Math.max(...porMes.map((linha) => linha.total));
  const destaques = porMes.filter((linha) => maior > 0 && linha.total === maior);

  // Com poucos meses, o `viewBox` continua do tamanho de 12, e as colunas vão
  // para o meio: sem isso, dois meses virariam duas colunas gigantes.
  const largura = Math.max(porMes.length, MESES_SEM_ROLAGEM) * COLUNA;
  const inicio = (largura - porMes.length * COLUNA) / 2;
  const base = TOPO + ALTURA_DAS_BARRAS;
  const altura = base + RODAPE;
  const rola = porMes.length > MESES_SEM_ROLAGEM;

  const primeiro = mesPorExtenso(porMes[0].mes);
  const ultimo = mesPorExtenso(porMes[porMes.length - 1].mes);
  const resumo =
    porMes.length === 1
      ? `Cadastros por mês, em ${primeiro}`
      : `Cadastros por mês, de ${primeiro} a ${ultimo}`;

  const rotulosDosDestaques = destaques.map(({ mes, total }) => {
    const { mes: abreviado, ano } = rotuloDoMes(mes);
    return `${abreviado}/${ano}: ${total}`;
  });

  return (
    <figure className="relative space-y-3 rounded-lg border border-dourado-200 bg-white p-4 break-inside-avoid">
      <figcaption className="space-y-1">
        <h2 className="text-lg font-bold text-azul">Cadastros por mês</h2>
        <p className="text-sm text-texto/75">Pela data em que o coletivo foi cadastrado.</p>
      </figcaption>

      <div className={rola ? "overflow-x-auto" : undefined}>
        <svg
          role="img"
          aria-label={resumo}
          viewBox={`0 0 ${largura} ${altura}`}
          className="h-auto w-full"
          style={rola ? { minWidth: `${porMes.length * 36}px` } : undefined}
        >
          <line
            x1={inicio}
            x2={inicio + porMes.length * COLUNA}
            y1={base}
            y2={base}
            className="stroke-texto/30"
            strokeWidth={1}
          />
          {porMes.map(({ mes, total }, indice) => {
            const { mes: abreviado, ano } = rotuloDoMes(mes);
            const centro = inicio + indice * COLUNA + COLUNA / 2;
            const alturaDaBarra = maior > 0 ? (total / maior) * ALTURA_DAS_BARRAS : 0;
            const destaque = maior > 0 && total === maior;
            const mostraAno = indice === 0 || abreviado === "jan";

            return (
              <g key={mes} data-mes={mes}>
                <title>{`${abreviado}/${ano}: ${total}`}</title>
                {total > 0 && (
                  <rect
                    x={centro - LARGURA_DA_BARRA / 2}
                    y={base - alturaDaBarra}
                    width={LARGURA_DA_BARRA}
                    height={alturaDaBarra}
                    rx={2}
                    data-destaque={destaque ? "sim" : undefined}
                    className={destaque ? "fill-dourado" : "fill-azul"}
                  />
                )}
                <text
                  x={centro}
                  y={base - alturaDaBarra - 4}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={600}
                  className="fill-azul tabular-nums"
                >
                  {total}
                </text>
                <text x={centro} y={base + 14} textAnchor="middle" fontSize={11} className="fill-texto">
                  {abreviado}
                </text>
                {mostraAno && (
                  <text
                    x={centro}
                    y={base + 28}
                    textAnchor="middle"
                    fontSize={10}
                    className="fill-texto/70"
                  >
                    {ano}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {destaques.length > 0 && (
        <p className="flex items-center gap-2 text-sm text-texto/75">
          <span aria-hidden="true" className="inline-block size-3 rounded-sm bg-dourado" />
          {destaques.length === 1
            ? `Em dourado, o mês com mais cadastros (${rotulosDosDestaques[0]}).`
            : `Em dourado, os meses com mais cadastros (${rotulosDosDestaques.join(", ")}).`}
        </p>
      )}

      {/* `sr-only` num `div`, e não na `<table>`: tabela ignora a altura de
          1 px e cresce com as linhas. Como `sr-only` é `position: absolute`,
          ela vazava para baixo do rodapé e criava um espaço em branco no fim
          da página. */}
      <div className="sr-only">
        <table>
          <caption>Cadastros por mês</caption>
          <thead>
            <tr>
              <th scope="col">Mês</th>
              <th scope="col">Cadastros</th>
            </tr>
          </thead>
          <tbody>
            {porMes.map(({ mes, total }) => (
              <tr key={mes}>
                <th scope="row">{mesPorExtenso(mes)}</th>
                <td>{total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
