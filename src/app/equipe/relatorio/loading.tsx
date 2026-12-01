/**
 * Esqueleto do Relatório enquanto a API responde.
 *
 * Na homologação o backend dorme no Render, e a primeira abertura pode levar
 * cerca de 1 minuto: o texto avisa, para a pessoa não achar que travou.
 * Aparece também ao trocar de filtro, que é uma navegação nova.
 */
const BLOCO = "rounded-lg bg-dourado-100 animate-pulse motion-reduce:animate-none";

export default function CarregandoRelatorio() {
  return (
    <section className="space-y-6">
      <div role="status" className="space-y-1">
        <p className="font-semibold text-azul">Carregando o relatório…</p>
        <p className="text-sm text-texto/75">
          Se o servidor estava parado, isso pode levar cerca de 1 minuto.
        </p>
      </div>

      <div aria-hidden="true" className="space-y-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[1, 2, 3, 4].map((cartao) => (
            <div key={cartao} data-esqueleto="cartao" className={`h-28 ${BLOCO}`} />
          ))}
        </div>
        {[1, 2, 3].map((grafico) => (
          <div key={grafico} data-esqueleto="grafico" className={`h-56 ${BLOCO}`} />
        ))}
      </div>
    </section>
  );
}
