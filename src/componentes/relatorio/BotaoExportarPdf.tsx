"use client";

/**
 * "Exportar PDF" do Relatório: abre a janela de impressão do navegador.
 *
 * Nada de gerar PDF no servidor: Puppeteer ou `@react-pdf` pesam na Vercel e
 * obrigariam a desenhar os gráficos uma segunda vez. O CSS de impressão
 * (`print:` nas classes) deixa a página pronta para "Salvar como PDF". Sem
 * JavaScript o botão não funciona, e o Ctrl+P dá o mesmo resultado.
 */
import { FileDown } from "lucide-react";

export function BotaoExportarPdf() {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 print:hidden">
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-azul px-4 font-medium text-bege hover:bg-azul-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
      >
        <FileDown aria-hidden="true" className="size-4" />
        Exportar PDF
      </button>
      <span className="text-sm text-texto/75">Na janela que abrir, escolha Salvar como PDF.</span>
    </div>
  );
}
