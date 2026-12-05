import type { Metadata } from "next";
import Link from "next/link";

import { RedirecionaContatoAntigo } from "@/componentes/saiba-mais/RedirecionaContatoAntigo";
import { caminhoDoSubgrupo, SUBGRUPOS } from "@/lib/saiba-mais";

// Sem `openGraph` próprio: declarar um descartaria o do layout, e a prévia
// padrão, com a logo da Casa, é justamente a que esta página deve ter.
export const metadata: Metadata = {
  title: "Saiba mais",
  description:
    "Informações sobre a Casa Paul Singer, a economia solidária em Niterói e a " +
    "ITES/IFRJ, que desenvolve a plataforma.",
  alternates: { canonical: "/saiba-mais" },
};

/**
 * A página índice do "Saiba mais": um cartão para cada subgrupo.
 *
 * **Estática, sem chamada à API.**
 *
 * **Sem bloco de contato.** O contato completo e oficial mora na página da
 * Casa Azul, e o cartão dela já o anuncia (ver
 * `docs/PRD/PRD_Saiba_Mais_Subgrupos_Estaticos_v1.md`).
 *
 * O `RedirecionaContatoAntigo` cuida dos links antigos `/saiba-mais#contato`,
 * que ficaram no rodapé por meses e podem estar salvos fora do site. O
 * fragmento nunca chega ao servidor, então só o navegador pode redirecioná-lo.
 */
export default function SaibaMais() {
  return (
    <article className="space-y-10">
      <RedirecionaContatoAntigo />

      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-azul">Saiba mais</h1>
        <p className="text-lg text-texto">
          Conheça quem está por trás da rede e da plataforma.
        </p>
      </header>

      <ul className="grid gap-4 md:grid-cols-3">
        {SUBGRUPOS.map(({ slug, nome, resumo }) => (
          // O cartão inteiro abre o subgrupo pelo "link esticado": o `::after`
          // do link do nome cobre o `<li>`, que é `relative`. Para o leitor de
          // tela continua um link só, com o nome do subgrupo.
          <li
            key={slug}
            className="relative rounded-xl border border-dourado-200 bg-white p-5 shadow-sm transition-[box-shadow,border-color] duration-200 focus-within:border-azul-300 focus-within:shadow-md focus-within:ring-2 focus-within:ring-azul hover:border-azul-300 hover:shadow-md motion-reduce:transition-none"
          >
            <h2 className="text-xl font-bold">
              <Link
                href={caminhoDoSubgrupo(slug)}
                className="text-azul outline-none after:absolute after:inset-0 hover:underline"
              >
                {nome}
              </Link>
            </h2>
            <p className="mt-2 text-texto">{resumo}</p>
          </li>
        ))}
      </ul>
    </article>
  );
}
