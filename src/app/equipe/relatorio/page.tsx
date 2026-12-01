import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CartoesDeIndicadores } from "@/componentes/relatorio/CartoesDeIndicadores";
import { buscarIndicadoresDoRelatorio } from "@/lib/api";
import { exigirEquipe, urlDoLogin } from "@/lib/equipe";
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
export default async function RelatorioDaEquipe() {
  const voltarPara = "/equipe/relatorio";

  // Em paralelo: com o Render acordando, esperar uma chamada de cada vez
  // multiplicaria a espera.
  const [usuario, indicadores] = await Promise.all([
    exigirEquipe(voltarPara),
    buscarIndicadoresDoRelatorio({}),
  ]);
  // A sessão expirou entre uma chamada e outra.
  if (!indicadores) redirect(urlDoLogin(voltarPara));

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-azul">Relatório da equipe</h1>
          <p>Olá, {usuario.nome}.</p>
        </div>
        {/* `<a>`, e não `<Link>`: o Admin não é página do Next. */}
        <a
          href={ENDERECO_DA_AREA_DA_EQUIPE}
          className="inline-flex min-h-11 items-center font-medium text-azul underline underline-offset-4 hover:text-azul-900"
        >
          Voltar ao Admin <span aria-hidden="true">&nbsp;→</span>
        </a>
      </header>

      <CartoesDeIndicadores indicadores={indicadores} />
    </section>
  );
}
