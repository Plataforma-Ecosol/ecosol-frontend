"use client";

/**
 * Fronteira de erro da Área da equipe (`/equipe/...`).
 *
 * Client Component, como exige o Next. Usa `retry()`, e não `reset()`: no
 * Next 16.3, `retry()` busca os dados de novo e renderiza outra vez, enquanto
 * `reset()` só limpa o erro. Com o backend acordando no Render, `reset()`
 * deixaria a página quebrada até um recarregamento manual.
 *
 * **A mensagem do erro não vai para a tela**, pelo mesmo motivo do `error.tsx`
 * da raiz: ela pode carregar a URL interna da API. O detalhe fica no log do
 * servidor.
 */
/**
 * Relativo, e não `ENDERECO_DA_AREA_DA_EQUIPE`: este arquivo roda no
 * navegador, onde `SITE_URL` e `ADMIN_URL` não existem, e o link sairia
 * apontando para `localhost`. O Admin abre por este mesmo site.
 */
const ADMIN = "/admin/";

export default function ErroDaEquipe({ retry }: { error: Error; retry: () => void }) {
  return (
    <section className="mx-auto max-w-prose py-12 text-center">
      <h1 className="text-2xl font-bold text-azul">Não foi possível carregar o relatório</h1>
      <p className="mt-4 text-texto/75">
        O servidor pode estar iniciando, o que leva cerca de 1 minuto na homologação. Tente
        de novo em instantes.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex min-h-11 items-center rounded-lg bg-azul px-4 font-medium text-bege hover:bg-azul-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
        >
          Tentar de novo
        </button>
        <a
          href={ADMIN}
          className="inline-flex min-h-11 items-center font-medium text-azul underline underline-offset-4 hover:text-azul-900"
        >
          Voltar ao Admin
        </a>
      </div>
    </section>
  );
}
