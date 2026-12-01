/**
 * Os quatro cartões de indicadores do Relatório da equipe.
 *
 * Componente puro: recebe a resposta de `/api/equipe/relatorio/indicadores/`
 * já no recorte dos filtros, e só a desenha. Nenhum número é escrito à mão,
 * nem o mínimo de pessoas da aptidão, que vem de `aptidao.minimo_de_pessoas`:
 * quando a regra da Casa Azul mudar no backend, o texto acompanha sozinho.
 *
 * Os cartões são uma lista, e cada `<li>` junta rótulo e número, para o leitor
 * de tela ler "Coletivos cadastrados, 48" de uma vez.
 */
import type { IndicadoresDoRelatorio } from "@/tipos/api";

/** `48` → `48`; `1234` → `1.234`. */
function numero(total: number): string {
  return total.toLocaleString("pt-BR");
}

function plural(total: number, singular: string, varios: string): string {
  return total === 1 ? singular : varios;
}

const CLASSES_DO_CARTAO =
  "rounded-lg border border-dourado-200 bg-dourado-50 p-4 break-inside-avoid";
const CLASSES_DO_NUMERO = "font-titulo text-3xl text-azul tabular-nums";

export function CartoesDeIndicadores({ indicadores }: { indicadores: IndicadoresDoRelatorio }) {
  const { total_coletivos, total_membros, aptidao, por_situacao } = indicadores;

  return (
    <ul
      aria-label="Indicadores"
      className="grid grid-cols-2 gap-3 md:grid-cols-4 print:grid-cols-4"
    >
      <li className={CLASSES_DO_CARTAO}>
        <p className="text-sm text-texto/75">
          {plural(total_coletivos, "Coletivo cadastrado", "Coletivos cadastrados")}
        </p>
        <p className={CLASSES_DO_NUMERO}>{numero(total_coletivos)}</p>
      </li>

      <li className={CLASSES_DO_CARTAO}>
        <p className="text-sm text-texto/75">
          {plural(total_membros, "Membro cadastrado", "Membros cadastrados")}
        </p>
        <p className={CLASSES_DO_NUMERO}>{numero(total_membros)}</p>
      </li>

      <li className={CLASSES_DO_CARTAO}>
        <p className="text-sm text-texto/75">
          Com pelo menos {numero(aptidao.minimo_de_pessoas)}{" "}
          {plural(aptidao.minimo_de_pessoas, "pessoa cadastrada", "pessoas cadastradas")}
        </p>
        <p>
          <span className={CLASSES_DO_NUMERO}>{numero(aptidao.aptos)}</span>{" "}
          <span className="text-sm text-texto/75">
            de {numero(total_coletivos)} {plural(total_coletivos, "coletivo", "coletivos")}
          </span>
        </p>
        {/* A regra oficial (todos os membros com todas as etapas de formação)
            ainda não existe no backend. Quando entrar, muda só este texto. */}
        <p className="mt-2 text-xs text-texto/70">
          Indicador provisório: ainda não considera as etapas de formação.
        </p>
      </li>

      <li className={CLASSES_DO_CARTAO}>
        <p className="text-sm text-texto/75">Por situação</p>
        <ul className="mt-1 space-y-0.5">
          {por_situacao.map(({ slug, nome, total }) => (
            <li key={slug} className="flex items-baseline justify-between gap-2">
              <span>{nome}</span>
              <strong className="font-titulo text-lg text-azul tabular-nums">
                {numero(total)}
              </strong>
            </li>
          ))}
        </ul>
      </li>
    </ul>
  );
}
