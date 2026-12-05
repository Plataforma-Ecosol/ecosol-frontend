/**
 * Os subgrupos do "Saiba mais": a lista única que a página índice, a rota
 * `/saiba-mais/[subgrupo]`, a navegação e o sitemap usam.
 *
 * **Estáticos, por decisão.** O texto de cada subgrupo fica no código, e não
 * no Admin, e muda só por PR. Não é dívida técnica: a Casa Azul vai ficar com
 * o controle da plataforma, e as páginas da ITES/IFRJ e da Economia Solidária
 * não podem virar um texto que qualquer login do Admin troca ou apaga (ver
 * `docs/PRD/PRD_Saiba_Mais_Subgrupos_Estaticos_v1.md`).
 *
 * **Os slugs são endereços publicados.** Mudar um quebra links salvos e a
 * entrada no sitemap. O `saiba-mais.test.ts` guarda a lista.
 */
import { temContato, type Casa } from "@/lib/casa";

/** O último trecho de `/saiba-mais/<slug>`. */
export type SlugDoSubgrupo = "casa-azul" | "economia-solidaria" | "ites-ifrj";

export type Subgrupo = {
  slug: SlugDoSubgrupo;
  /** O nome curto: cartão da índice, pílulas e trilha. */
  nome: string;
  /** Uma frase para o cartão da página índice. */
  resumo: string;
  /**
   * A descrição da página no Google e na prévia de link, com até 160
   * caracteres. Não é o `resumo`: aqui a frase aparece sozinha, sem a índice
   * em volta, e precisa dizer quem é e onde fica.
   */
  descricao: string;
};

/**
 * Nesta ordem na página índice e na navegação.
 *
 * Os resumos e as descrições são rascunhos, para validar com a Casa Azul junto
 * com os textos do conteúdo inicial (frontend#74). Só descrevem o que já está
 * em cada página, sem informação nova.
 *
 * Quem desenvolve a plataforma é a ITES, sozinha; a Casa Azul é consultada e
 * aprova as mudanças. Texto daqui não divide a autoria com a Casa.
 */
export const SUBGRUPOS: readonly Subgrupo[] = [
  {
    slug: "casa-azul",
    nome: "Casa Azul",
    resumo: "Quem somos, contato, endereço e horário de atendimento da Casa Paul Singer.",
    // Sem listar telefone e e-mail: um dado que sai de `lib/casa.ts` some da
    // página (`temContato`), e a descrição continuaria prometendo.
    descricao:
      "A Casa da Economia Solidária Paul Singer é o centro público de referência " +
      "da economia solidária em Niterói. Conheça a Casa e saiba como falar com ela.",
  },
  {
    slug: "economia-solidaria",
    nome: "Economia Solidária",
    resumo: "O que é a economia solidária e como funciona a rede de Niterói.",
    descricao:
      "O que é a economia solidária e como funciona a Rede de Economia Solidária " +
      "de Niterói, com seus coletivos, feiras e eventos.",
  },
  {
    slug: "ites-ifrj",
    nome: "ITES/IFRJ",
    resumo: "A incubadora do IFRJ Campus Niterói que desenvolve esta plataforma.",
    descricao:
      "A ITES, Incubadora Tecnológica de Empreendimentos Solidários do IFRJ " +
      "Campus Niterói, é quem desenvolve esta plataforma.",
  },
];

/** O subgrupo de um slug da URL, ou `undefined` se ele não existir. */
export function buscarSubgrupo(slug: string): Subgrupo | undefined {
  return SUBGRUPOS.find((subgrupo) => subgrupo.slug === slug);
}

export function caminhoDoSubgrupo(slug: SlugDoSubgrupo): string {
  return `/saiba-mais/${slug}`;
}

/**
 * Para onde leva o "Fale com a Casa" do rodapé.
 *
 * O contato completo mora na página da Casa Azul. Sem o bloco de contato, a
 * âncora `#contato` não existiria, e o link vai só para a página.
 */
export function caminhoDoContato(casa: Casa): string {
  const pagina = caminhoDoSubgrupo("casa-azul");
  return temContato(casa) ? `${pagina}#contato` : pagina;
}
