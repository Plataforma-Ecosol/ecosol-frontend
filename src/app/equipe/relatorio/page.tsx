import type { Metadata } from "next";
import { redirect } from "next/navigation";

import Link from "next/link";

import { CartoesDeIndicadores } from "@/componentes/relatorio/CartoesDeIndicadores";
import { FiltrosDoRelatorio } from "@/componentes/relatorio/FiltrosDoRelatorio";
import { GraficoDeBarras } from "@/componentes/relatorio/GraficoDeBarras";
import { GraficoPorMes } from "@/componentes/relatorio/GraficoPorMes";
import { buscarDistribuicaoDoRelatorio, buscarIndicadoresDoRelatorio } from "@/lib/api";
import { comParametros, type ParametrosDaRota } from "@/lib/consulta";
import { exigirEquipe, urlDoLogin } from "@/lib/equipe";
import {
  filtrosDoRelatorio,
  hojeEmSaoPaulo,
  linhasDeBairro,
  linhasDeCategoria,
  temFiltro,
} from "@/lib/relatorio";
import { ENDERECO_DA_AREA_DA_EQUIPE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Relatório da equipe",
  // Sempre fora do buscador, em qualquer ambiente.
  robots: { index: false, follow: false },
};

/**
 * Relatório de coletivos da Área da equipe (frontend#66), só para quem tem
 * sessão de equipe no Django Admin (`is_staff`).
 *
 * Só contagens: as respostas da API do Relatório não trazem nome de coletivo
 * nem dado de pessoa (HU21, cenário 5). Ver
 * `docs/PRD/PRD_Relatorio_de_Coletivos_v1.md`.
 */
type Props = { searchParams: Promise<ParametrosDaRota> };

export default async function RelatorioDaEquipe({ searchParams }: Props) {
  // Filtros já limpos: data inválida ou situação fora da lista não chegam à
  // API, que responderia 400 e derrubaria a página.
  const filtros = filtrosDoRelatorio(await searchParams);
  // Com a query: quem abre um link filtrado sem sessão volta ao mesmo recorte.
  const voltarPara = `/equipe/relatorio${comParametros({}, filtros)}`;

  // Em paralelo: com o Render acordando, esperar uma chamada de cada vez
  // multiplicaria a espera.
  const [usuario, indicadores, distribuicao] = await Promise.all([
    exigirEquipe(voltarPara),
    buscarIndicadoresDoRelatorio(filtros),
    buscarDistribuicaoDoRelatorio(filtros),
  ]);
  // A sessão expirou entre uma chamada e outra.
  if (!indicadores || !distribuicao) redirect(urlDoLogin(voltarPara));

  const bairros = linhasDeBairro(distribuicao.por_bairro);
  const semDados = indicadores.total_coletivos === 0;

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-azul">Relatório da equipe</h1>
          <p>Olá, {usuario.nome}.</p>
        </div>
        {/* `<a>`, e não `<Link>`: o Admin não é página do Next. */}
        <a href={ENDERECO_DA_AREA_DA_EQUIPE} className={CLASSES_DO_LINK}>
          Voltar ao Admin <span aria-hidden="true">&nbsp;→</span>
        </a>
      </header>

      <FiltrosDoRelatorio
        filtros={filtros}
        situacoes={indicadores.por_situacao}
        hoje={hojeEmSaoPaulo()}
      />

      {semDados ? (
        // Sem coletivo no recorte, uma mensagem no lugar de cartões zerados e
        // gráficos vazios (HU21, cenário 4). Os filtros continuam acima.
        <SemDados filtrando={temFiltro(filtros)} />
      ) : (
        <>
          <CartoesDeIndicadores indicadores={indicadores} />

          <GraficoDeBarras
            titulo="Coletivos por bairro"
            nota={
              bairros.some((linha) => linha.tipo === "outros")
                ? "Os 10 bairros com mais coletivos. Os demais aparecem somados em “Outros”."
                : undefined
            }
            linhas={bairros}
          />
          <GraficoDeBarras
            titulo="Coletivos por categoria"
            nota="Um coletivo pode estar em mais de uma categoria, por isso a soma passa do total."
            linhas={linhasDeCategoria(distribuicao.por_categoria)}
          />
          <GraficoPorMes porMes={distribuicao.por_mes} />
        </>
      )}
    </section>
  );
}

const CLASSES_DO_LINK =
  "inline-flex min-h-11 items-center font-medium text-azul underline underline-offset-4 hover:text-azul-900";

function SemDados({ filtrando }: { filtrando: boolean }) {
  return (
    <div className="rounded-lg border border-dourado-200 bg-dourado-50 p-6 text-center">
      {filtrando ? (
        <>
          <p className="font-semibold text-azul">Nenhum coletivo cadastrado com esse filtro.</p>
          <Link href="/equipe/relatorio" className={CLASSES_DO_LINK}>
            Limpar filtros
          </Link>
        </>
      ) : (
        <>
          <p className="font-semibold text-azul">Ainda não há coletivos cadastrados.</p>
          {/* `<a>`: o Admin não é página do Next. */}
          <a href={`${ENDERECO_DA_AREA_DA_EQUIPE}rede/coletivo/add/`} className={CLASSES_DO_LINK}>
            Cadastrar coletivo no Admin
          </a>
        </>
      )}
    </div>
  );
}
