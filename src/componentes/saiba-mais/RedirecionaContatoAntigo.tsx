"use client";

import { useEffect } from "react";

import { CASA } from "@/lib/casa";
import { caminhoDoContato } from "@/lib/saiba-mais";

/**
 * Leva o antigo `/saiba-mais#contato` ao contato da Casa Azul.
 *
 * O "Fale com a Casa" morou na página índice, com `id="contato"`, e esse
 * endereço ficou no rodapé por meses: pode estar salvo fora do site. O bloco
 * saiu da índice, e o fragmento nunca chega ao servidor, então só o navegador
 * pode redirecioná-lo.
 *
 * `replace`, e não `assign`: o "voltar" do navegador não pode cair de novo na
 * índice e redirecionar outra vez.
 *
 * Não desenha nada, e a índice continua estática.
 */
export function RedirecionaContatoAntigo() {
  useEffect(() => {
    if (window.location.hash === "#contato") {
      window.location.replace(caminhoDoContato(CASA));
    }
  }, []);

  return null;
}
