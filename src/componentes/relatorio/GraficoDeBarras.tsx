/**
 * Gráfico de barras horizontais do Relatório (por bairro e por categoria).
 *
 * HTML puro, sem biblioteca: cada barra é uma `div` com largura em %, e o
 * componente é de servidor, sem JavaScript no navegador. O valor fica escrito
 * ao lado de cada barra, então a cor é só apoio, nunca a única informação. A
 * barra é `aria-hidden`: o leitor de tela lê o item da lista, "Centro: 9
 * coletivos". Ver a decisão "Gráficos sem biblioteca" no PRD do Relatório.
 */
import type { LinhaDoGrafico } from "@/lib/relatorio";

const COR_DA_BARRA: Record<LinhaDoGrafico["tipo"], string> = {
  normal: "bg-azul",
  outros: "bg-dourado",
  "sem-informacao": "bg-texto/30",
};

export function GraficoDeBarras({
  titulo,
  nota,
  linhas,
}: {
  titulo: string;
  nota?: string;
  linhas: LinhaDoGrafico[];
}) {
  const maior = Math.max(0, ...linhas.map((linha) => linha.total));

  return (
    <figure className="space-y-3 rounded-lg border border-dourado-200 bg-white p-4 break-inside-avoid">
      <figcaption className="space-y-1">
        <h2 className="text-lg font-bold text-azul">{titulo}</h2>
        {nota && <p className="text-sm text-texto/75">{nota}</p>}
      </figcaption>

      <ul className="space-y-2">
        {linhas.map(({ rotulo, total, tipo }) => (
          <li
            key={`${tipo}-${rotulo}`}
            // A coluna do rótulo encolhe no celular, e o texto quebra linha em
            // vez de ser cortado.
            className="grid grid-cols-[minmax(0,7rem)_1fr_auto] items-center gap-x-3 text-sm sm:grid-cols-[minmax(0,12rem)_1fr_auto]"
          >
            <span className={`break-words ${tipo === "sem-informacao" ? "text-texto/70" : ""}`}>
              {rotulo}
              <span className="sr-only">: </span>
            </span>
            <span aria-hidden="true" className="h-4 rounded-sm bg-dourado-50">
              <span
                data-tipo={tipo}
                className={`block h-full rounded-sm ${COR_DA_BARRA[tipo]} ${total > 0 ? "min-w-1" : ""}`}
                style={{ width: `${maior > 0 ? (total / maior) * 100 : 0}%` }}
              />
            </span>
            <span className="text-right font-semibold text-azul tabular-nums">
              {total.toLocaleString("pt-BR")}
              <span className="sr-only"> {total === 1 ? "coletivo" : "coletivos"}</span>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
