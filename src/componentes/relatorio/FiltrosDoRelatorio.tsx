/**
 * Filtros do Relatório: atalhos de período, datas, situação e o recorte atual.
 *
 * Tudo na URL, num formulário GET, como os filtros da agenda: funciona sem
 * JavaScript, e o link filtrado pode ser enviado para a equipe (HU21,
 * cenário 3). Os mesmos filtros valem para os cartões e para os gráficos.
 *
 * As opções de situação vêm da API (`por_situacao`), com o nome pronto.
 */
import Form from "next/form";
import Link from "next/link";

import { Input } from "@/componentes/ui/input";
import { comParametros } from "@/lib/consulta";
import { atalhosDePeriodo, descricaoDoRecorte, temFiltro } from "@/lib/relatorio";
import type { FiltrosDoRelatorio as Filtros, IndicadoresDoRelatorio } from "@/tipos/api";

const CAMINHO = "/equipe/relatorio";

const CLASSES_DO_SELECT =
  "h-11 w-full rounded-lg border border-azul-500 bg-white px-3 text-base text-texto focus-visible:border-azul focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul md:text-sm";

export function FiltrosDoRelatorio({
  filtros,
  situacoes,
  hoje,
}: {
  filtros: Filtros;
  situacoes: IndicadoresDoRelatorio["por_situacao"];
  /** AAAA-MM-DD, no fuso de São Paulo: a base dos atalhos. */
  hoje: string;
}) {
  return (
    <section aria-label="Filtros do relatório" className="space-y-4 print:hidden">
      <nav aria-label="Atalhos de período">
        <ul className="flex flex-wrap gap-2">
          {atalhosDePeriodo(hoje).map(({ rotulo, de, ate }) => {
            // Ativo só quando as duas datas da URL batem exatamente com as dele.
            const ativo = filtros.de === de && filtros.ate === ate;
            return (
              <li key={rotulo}>
                <Link
                  href={`${CAMINHO}${comParametros({}, { de, ate, situacao: filtros.situacao })}`}
                  aria-current={ativo ? "true" : undefined}
                  className={
                    "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors " +
                    (ativo
                      ? "border-azul bg-azul text-bege"
                      : "border-azul-200 bg-white text-azul hover:border-azul hover:bg-azul-50")
                  }
                >
                  {rotulo}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <Form
        action={CAMINHO}
        className="grid gap-3 sm:grid-cols-2 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end"
      >
        {/* `type="date"` já entrega AAAA-MM-DD, o único formato que a API aceita. */}
        <label className="grid gap-1 text-sm font-medium">
          De
          <Input type="date" name="de" defaultValue={filtros.de} />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Até
          <Input type="date" name="ate" defaultValue={filtros.ate} />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Situação
          <select name="situacao" defaultValue={filtros.situacao ?? ""} className={CLASSES_DO_SELECT}>
            <option value="">Todas as situações</option>
            {situacoes.map(({ slug, nome }) => (
              <option key={slug} value={slug}>
                {nome}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-azul px-4 font-medium text-bege hover:bg-azul-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
        >
          Aplicar
        </button>
      </Form>

      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-texto/75">
        <span>{descricaoDoRecorte(filtros, situacoes)}</span>
        {temFiltro(filtros) && (
          <Link
            href={CAMINHO}
            className="inline-flex min-h-11 items-center font-medium text-azul underline underline-offset-4 hover:text-azul-900"
          >
            Limpar filtros
          </Link>
        )}
      </p>
    </section>
  );
}
