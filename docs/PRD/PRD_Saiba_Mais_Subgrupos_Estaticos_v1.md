# PRD — Saiba mais: subgrupos estáticos, índice sem o "Fale com a Casa" e o Fórum

04/12/2026 · Jean Macedo

## Contexto e objetivo

A equipe tomou três decisões sobre a aba "Saiba mais":

1. **O bloco "Fale com a Casa" sai da página índice** (`/saiba-mais`). Ele ficou solto entre os cartões, sem relação com eles, e repete um contato que já tem lugar próprio na página da Casa Azul.
2. **As páginas dos subgrupos passam a ser estáticas, com o texto no código**, e não no Admin. A ITES (hoje, Jean e Vinícius) vai sair do projeto, e a Casa Azul vai ficar com o controle total da plataforma. As páginas sobre a **ITES/IFRJ** e sobre a **Economia Solidária** precisam continuar no ar e com o mesmo conteúdo depois disso. Elas não podem virar um texto que qualquer pessoa com login no Admin troca ou apaga.
3. **Entra um quarto subgrupo: o Fórum de Economia Solidária de Niterói.**

A segunda decisão desfaz um caminho que estava pela metade. O backend já tem as seções editáveis (`SecaoSaibaMais`, Admin e `GET /api/saiba-mais/`) na `staging`, e o frontend tem o PR [#81](https://github.com/Plataforma-Ecosol/ecosol-frontend/pull/81) aberto para consumir esse endpoint. Este PRD diz o que fica, o que sai, o que entra e em que ordem.

**História (HU22, ajustada):** como visitante do portal (sem login), quero encontrar separadas as informações sobre a Casa Paul Singer, a Economia Solidária, o Fórum de Economia Solidária de Niterói e a ITES/IFRJ, para achar mais rápido o que procuro.

- **História-mãe:** [#71](https://github.com/Plataforma-Ecosol/ecosol-frontend/issues/71), "Subgrupos na aba Saiba mais · 12 pts"
- **Cards novos (a criar):**
  - frontend: "[Institucional] Saiba mais: índice sem 'Fale com a Casa' e subgrupos estáticos"
  - frontend: "[Institucional] Saiba mais: subgrupo Fórum de Economia Solidária de Niterói"
  - frontend: "[Institucional] Saiba mais: guarda das páginas institucionais"
  - backend: "[Institucional] Saiba mais: remover as seções do Admin e da API"
- **Requisitos:** RF21 / HU22 continuam, agora com quatro subgrupos. **RF22 / HU23 ("Editar o conteúdo do Saiba mais") saem** (ver "Documentação").
- **Release:** R3 · Área da equipe e Saiba mais
- **Escopo:** frontend, backend e documentação de requisitos.
- **Ponto de partida:** a `staging` do frontend com o [#79](https://github.com/Plataforma-Ecosol/ecosol-frontend/pull/79) (navegação) e o [#80](https://github.com/Plataforma-Ecosol/ecosol-frontend/pull/80) (metadata e sitemap) já mesclados. Nenhum dos dois depende da API.

## Decisões

### O que fica estático

- **Os quatro subgrupos são estáticos, inclusive o da Casa Azul, e continuam assim depois da passagem do projeto para a Casa** (confirmado em 04/12/2026). Os textos ficam nos componentes `Conteudo*`, em `lib/casa.ts` e em `lib/saiba-mais.ts`, como já estão na `staging`. As páginas continuam geradas no build (●), sem chamada à API e sem ISR. Mudar o telefone ou o horário da Casa também é por PR.
- **O conteúdo editável sai do backend, e não fica só escondido.** Manter o modelo no Admin sem o site usar seria pior que removê-lo: alguém editaria uma seção, nada mudaria no site, e o endpoint público continuaria servindo um texto que ninguém revisa. Como o `SecaoSaibaMais` **nunca chegou à `main`**, a produção não perde nada. Só a homologação precisa da migration de remoção.

### Até onde a proteção vai

Com o controle total da Casa Azul (dona da organização no GitHub, do Vercel, do Render e do Supabase), **nenhum mecanismo técnico impede a dona do sistema de mudar o próprio sistema**. Este PRD não promete isso. O que ele faz é tirar essas páginas do alcance do uso diário e deixar qualquer mudança nelas deliberada e visível:

| Camada | O que garante |
| --- | --- |
| **Texto no código, fora do Admin** | Quem usa o Admin no dia a dia (cadastrar coletivo, evento, ponto) não consegue alterar nem apagar essas páginas. Esse é o caso que a equipe quer evitar. |
| **Mudança só por PR, com CI** | Mudar o texto exige alguém que saiba programar, uma branch, um PR e o CI verde. Nada muda por engano ou por um clique. |
| **Guarda em teste** (PR D) | Um teste falha se o subgrupo da ITES/IFRJ, o da Economia Solidária ou o do Fórum sumir da lista, ou se o crédito da ITES sair da página. Para remover, é preciso apagar o teste, e isso aparece no diff do PR. |
| **Registro escrito** (PR D) | O README e o comentário de `lib/saiba-mais.ts` explicam por que essas páginas existem e o que foi combinado. Quem chegar depois encontra o motivo antes de mexer. |

**CODEOWNERS fica de fora, de propósito.** A primeira versão deste PRD exigia a aprovação de um time `ites` nesses arquivos. Isso não serve: quando a ITES sair, o time fica vazio e trava qualquer mudança, inclusive as legítimas, como corrigir um link quebrado. E o dono da organização pode desligar a regra a qualquer momento, então ela não protege contra quem ela deveria proteger.

**Proteção além do código** (fora do escopo deste PRD, decisão da ITES com o IFRJ): o único compromisso que obriga a Casa depois da saída da ITES é um acordo. Há dois caminhos:
- uma cláusula no termo de passagem do projeto para a Casa Azul, sobre manter as páginas da ITES/IFRJ e da Economia Solidária;
- um termo adicional na licença. A GPLv3, na seção 7(b), permite exigir que as atribuições de autoria sejam preservadas. Isso precisa ser decidido por quem tem os direitos sobre o código (o IFRJ, pelo núcleo de inovação do campus), e não pela equipe de desenvolvimento.

### Índice e link antigo

- **A índice fica só com o título, a frase de abertura e os quatro cartões.** O cartão da Casa Azul já anuncia "contato, endereço e horário", e o contato completo e oficial mora em `/saiba-mais/casa-azul#contato`, que é para onde o rodapé já aponta.
- **Os links antigos `/saiba-mais#contato` continuam funcionando.** O bloco tinha `id="contato"` porque esse endereço ficou no rodapé por meses e pode estar salvo fora do site. O fragmento não chega ao servidor, então não há como redirecioná-lo no Next nem no Vercel. Um componente de cliente pequeno, `RedirecionaContatoAntigo`, resolve: ao montar, se `location.hash === "#contato"`, chama `location.replace(caminhoDoContato(CASA))`. Ele não desenha nada e não muda o caráter estático da página.

### O Fórum

- **Slug `forum-economia-solidaria`, nome no cartão "Fórum de Economia Solidária"**, título da página "Fórum de Economia Solidária de Niterói". A rota fica `/saiba-mais/forum-economia-solidaria`.
- **Ordem proposta:** Casa Azul, Economia Solidária, Fórum, ITES/IFRJ. Vai de quem atende o público à rede, depois a quem a organiza e, por último, a quem fez a plataforma, que é crédito.
- **Nenhum texto inventado.** Vale a regra de `lib/casa.ts`: campo não confirmado fica ausente, nunca com texto provisório. O subgrupo só entra na lista no PR que trouxer o texto validado. Até lá, não existe cartão nem rota do Fórum.
- **Contato só institucional.** Se o Fórum tiver e-mail ou rede social, entra o canal do Fórum, nunca o telefone ou o e-mail pessoal de quem coordena.

## O que muda

### Frontend · PR A: índice sem o "Fale com a Casa"

Branch `feat/saiba-mais-indice-sem-contato`, a partir da `staging` depois do #79 e do #80.

**`src/app/saiba-mais/page.tsx`**
- Sai a `<section id="contato">` inteira, com o telefone, o `BotaoCopiar`, o e-mail e o link "Endereço, horário e redes sociais".
- Saem os imports que só ela usava: `ArrowRight`, `Mail`, `Phone`, `BotaoCopiar`, `CASA`, `telefoneDaCasa`, `temContato`. `BotaoCopiar`, `telefoneDaCasa` e `temContato` continuam no projeto, porque a Casa Azul e o perfil do coletivo os usam.
- Entra `<RedirecionaContatoAntigo />`.
- O comentário da página deixa de explicar o contato curto e passa a explicar o redirecionamento do fragmento antigo.

**`src/componentes/saiba-mais/RedirecionaContatoAntigo.tsx` (novo)**

```tsx
"use client";

import { useEffect } from "react";

import { CASA } from "@/lib/casa";
import { caminhoDoContato } from "@/lib/saiba-mais";

/** Leva o antigo `/saiba-mais#contato` ao contato da Casa Azul. Não desenha nada. */
export function RedirecionaContatoAntigo() {
  useEffect(() => {
    if (window.location.hash === "#contato") {
      window.location.replace(caminhoDoContato(CASA));
    }
  }, []);
  return null;
}
```

`replace`, e não `assign`: o "voltar" do navegador não deve cair de novo na índice e redirecionar outra vez.

### Frontend · PR B: subgrupos estáticos por decisão

Branch `chore/saiba-mais-sem-api`. Quase só comentários e testes: o código da `staging` já é estático. O PR deixa registrado que é assim de propósito, para ninguém religar a API achando que é dívida técnica.

- **`src/lib/saiba-mais.ts`**: o comentário do topo deixa de dizer que os slugs são os do backend e que "o conteúdo vai vir da API". Os slugs passam a ser só os das rotas publicadas.
- **`src/lib/saiba-mais.test.ts`**: o primeiro teste deixa de ser "guarda contra divergir do backend" e passa a guardar as rotas publicadas (mudar um slug quebra links salvos e o sitemap). O teste "os nomes são os rótulos do backend" vira "os nomes dos cartões".
- **`src/lib/casa.ts`**: sai a frase sobre o "futuro endpoint `GET /api/institucional/`". Entra: os dados ficam no código por decisão (este PRD), e a mudança é por PR.
- **`src/componentes/saiba-mais/ConteudoItesIfrj.tsx`**: sai o "quando o resto passar a vir do Admin".
- **Correção de autoria do #82**: o commit `6a01953` ("Quem somos" sem dividir a autoria da plataforma) muda o texto de `CASA.quem_somos` e acrescenta um teste. Ele entra neste PR, ou num PR próprio a partir da `staging`, **sem** o comentário "são a reserva do build sem API", que deixa de ser verdade.

### Frontend · PR C: subgrupo do Fórum

Branch `feat/saiba-mais-forum`, depois do PR A. **Só abre com o texto do Fórum em mãos** (ver "Questões em aberto").

- **`src/lib/saiba-mais.ts`**: `"forum-economia-solidaria"` entra em `SlugDoSubgrupo`, e o objeto do Fórum entra em `SUBGRUPOS`, na terceira posição, com `nome`, `resumo` e `descricao` (até 160 caracteres, como os outros).
- **`src/componentes/saiba-mais/ConteudoForum.tsx` (novo)**: componente de servidor, estático, no mesmo molde do `ConteudoEconomiaSolidaria`. Os blocos dependem do texto recebido. O esperado é: o que é o Fórum, quando e onde se reúne, como participar e o canal institucional, se houver.
- **`src/app/saiba-mais/[subgrupo]/page.tsx`**: o Fórum entra no mapa `CONTEUDO`. O tipo `Record<SlugDoSubgrupo, …>` faz o `typecheck` falhar se o slug existir sem componente.
- **`src/app/saiba-mais/page.tsx`**: a grade passa de `md:grid-cols-3` para `sm:grid-cols-2 lg:grid-cols-4`. Com quatro cartões, três colunas deixariam um cartão sozinho na segunda linha.
- **Sem mudança de código** na navegação (`NavegacaoDosSubgrupos` já usa `flex-wrap`), na trilha, no sitemap e em `generateStaticParams`: todos leem `SUBGRUPOS`.
- **Imagem**, se o Fórum mandar logo ou foto: `next/image`, arquivo em `public/`, com `alt` descritivo.

### Frontend · PR D: guarda das páginas institucionais

Branch `test/saiba-mais-paginas-institucionais`, depois do PR C.

**`src/lib/saiba-mais.test.ts`**, num `describe` próprio, "páginas institucionais (não remover sem decisão registrada)":
- `economia-solidaria`, `forum-economia-solidaria` e `ites-ifrj` estão em `SUBGRUPOS`;
- cada um gera rota em `generateStaticParams` e entrada no sitemap.

**`src/componentes/saiba-mais/ConteudoItesIfrj.test.tsx`**: o crédito continua lá, com o nome da ITES por extenso, o IFRJ Campus Niterói, a licença GPLv3 e o link do repositório.

Os dois testes começam com um comentário que aponta para este PRD: quem quiser apagá-los fica sabendo, antes, o que foi combinado.

**`README.md`**, seção nova "Páginas institucionais do Saiba mais":
- o que são as quatro páginas e por que são estáticas;
- que as páginas da ITES/IFRJ, da Economia Solidária e do Fórum ficam no ar depois da saída da ITES, por acordo com a Casa Azul;
- como mudar um texto: arquivo, PR e CI.

### Backend · PR E: remover as seções editáveis

Branch `chore/remover-secoes-saiba-mais`, a partir da `staging` do backend.

| Onde | O que sai |
| --- | --- |
| `rede/admin.py` | `SecaoSaibaMaisAdmin` e o import |
| `config/settings.py` | o item "Saiba mais" do menu lateral do Unfold |
| `rede/urls.py` | o registro `saiba-mais` no router e o comentário sobre ele |
| `rede/views.py` | `SecaoSaibaMaisViewSet` |
| `rede/serializers.py` | `SecaoSaibaMaisSerializer` |
| `rede/models/__init__.py` | a exportação de `SecaoSaibaMais` |
| `rede/models/secao_saiba_mais.py` | a classe `SecaoSaibaMais`. **Fica só a função `caminho_da_imagem`** (ver abaixo) |
| `tests/` | `test_api_saiba_mais.py`, `test_saiba_mais_models.py` e os casos do Saiba mais em `test_admin.py` |
| `README.md` | a seção "Saiba mais", as duas linhas da tabela de rotas e a linha da tabela do Admin |

**Migration `0008_remover_secaosaibamais`**: um `DeleteModel("SecaoSaibaMais")`. A `0006` e a `0007` **ficam**, porque a homologação já as aplicou e o histórico de migrations não pode ter buraco.

**Por que a `caminho_da_imagem` fica:** a `0006` faz `import rede.models.secao_saiba_mais` e usa `caminho_da_imagem` no `upload_to`. Se a função sumir, o `migrate` quebra em banco novo (CI, Docker local) já na `0006`. A documentação do Django manda manter a função enquanto houver migration que a cite. O módulo fica só com ela e um comentário dizendo isso.

**Imagens na homologação:** se alguém subiu imagem numa seção, ela está no bucket da homologação, em `saiba-mais/`. O `DeleteModel` não apaga arquivo. Conferir a pasta no Supabase Storage da homologação e apagá-la à mão depois do deploy. A produção não tem essa pasta.

**Teste novo:** `GET /api/saiba-mais/` responde `404`. É a guarda para a rota não voltar sem uma decisão.

## Destino dos PRs e cards abertos

| Item | Destino |
| --- | --- |
| PR #79 · navegação ([#73](https://github.com/Plataforma-Ecosol/ecosol-frontend/issues/73)) | Segue. Não usa a API. |
| PR #80 · metadata e sitemap ([#76](https://github.com/Plataforma-Ecosol/ecosol-frontend/issues/76)) | Segue. Não usa a API. |
| PR #81 · conteúdo da API ([#75](https://github.com/Plataforma-Ecosol/ecosol-frontend/issues/75)) | **Fechar sem merge.** O #75 fecha como "not planned", com um comentário que aponta para este PRD. |
| PR #82 · conteúdo inicial ([#74](https://github.com/Plataforma-Ecosol/ecosol-frontend/issues/74)) | **Fechar e refazer** a partir da `staging`, só com a correção de autoria (ver PR B). O #82 parte do #81 e levaria junto a integração com a API. O #74 continua aberto, e a validação dos textos com a Casa Azul antes do merge continua valendo. |
| [#71](https://github.com/Plataforma-Ecosol/ecosol-frontend/issues/71) · história-mãe | Passa a ter quatro subgrupos. O critério "Conteúdo vindo da API, com o conteúdo atual como base" vira "Conteúdo fixo no código, alterado só por PR". Saem os 3 pts do #75 e entram os cards do Fórum e da guarda. |
| backend #60 a #63 (já fechados) | Sem mudança. O PR E cita este PRD. |

## Ordem

1. Mesclar o #79 e o #80.
2. Fechar o #81 e o #82, com o comentário nos cards.
3. PR E (backend) e PR A (frontend), em qualquer ordem: o frontend da `staging` não chama `/api/saiba-mais/`.
4. PR B.
5. PR C, quando o texto do Fórum chegar.
6. PR D, logo depois do C, para a guarda já nascer com os quatro subgrupos. Se o texto do Fórum demorar, o D entra antes, sem a linha do Fórum, e o C acrescenta essa linha.
7. Atualizar a documentação de requisitos (abaixo).
8. **Antes da saída da ITES:** a passagem do projeto para a Casa Azul, com o README do PR D e, se a ITES e o IFRJ decidirem, o acordo sobre as páginas institucionais.

## Testes

**Frontend**
- `app/saiba-mais/page.test.tsx`: sai o bloco "contato curto (#contato)". Entram:
  - a índice não tem `id="contato"`, nem o título "Fale com a Casa", nem link `tel:` ou `mailto:`;
  - um cartão por subgrupo, na ordem de `SUBGRUPOS` (quatro, depois do PR C), além do `h1` e do canônico, como hoje.
- `RedirecionaContatoAntigo.test.tsx` (novo):
  - com `#contato` na URL, chama `location.replace("/saiba-mais/casa-azul#contato")`;
  - sem fragmento, ou com outro fragmento, não chama nada;
  - não desenha nada.
- `ConteudoForum.test.tsx` (novo): `h2` de cada bloco; canal externo com o aviso de nova aba, como nos outros subgrupos; nenhum `<address>` (o endereço oficial da página é o da Casa).
- `[subgrupo]/page.test.tsx`: o Fórum com título, descrição e canônico próprios.
- `sitemap.test.ts`: a entrada do Fórum (já coberta pela regra "um por item de `SUBGRUPOS`").
- `lib/saiba-mais.test.ts`: os testes de slug e de nome com os títulos novos, sem citar o backend, mais a guarda do PR D.
- `lib/casa.test.ts`: o teste de autoria do #82.

**Backend**
- `python manage.py makemigrations --check --dry-run` sem mudança pendente depois da `0008`.
- `migrate` do zero num banco vazio, para provar que a `0006` ainda importa.
- `GET /api/saiba-mais/` e `GET /api/saiba-mais/quem-somos/` respondem `404`.
- O menu do Admin sem "Saiba mais".

Em todos: `lint`, `typecheck`/`ruff`, testes e `next build` verdes. No log do build, `/saiba-mais` e as subpáginas continuam estáticas (●/○).

## Acessibilidade e celular

- A índice perde um bloco, e a hierarquia de títulos fica `h1` → `h2` dos cartões, sem salto.
- Com quatro cartões: uma coluna em 360 px, duas a partir do `sm`, quatro a partir do `lg`, sem rolagem horizontal.
- As quatro pílulas da navegação quebram linha em 360 px (`flex-wrap`), como as três de hoje.
- O redirecionamento usa `replace`. Quem chega por um link antigo não fica preso num "voltar" que redireciona de novo.

## LGPD

- O PR E **reduz** o que é público: sai um endpoint aberto.
- No Fórum, só canais institucionais. Nome de quem coordena só entra se o Fórum pedir e autorizar por escrito, e nunca com telefone ou e-mail pessoal.

## Documentação

No `ecosol-docs`, em `docs/especificacao-requisitos/`:
- `historias-de-usuario.md`:
  - HU22 com os quatro subgrupos, na descrição e nos cenários;
  - HU23 marcada como **removida em 04/12/2026**, com o motivo e o link para este PRD; a linha dela sai do índice.
- `matriz-de-rastreabilidade.md`: a linha do RF22 sai. A do RF21 aponta para os testes do frontend, inclusive a guarda do PR D.
- `revisao-dos-requisitos.md`: registra a remoção do RF22 e o quarto subgrupo.
- `README.md`: a contagem "22 RF" vira "21 RF".

## Critérios de aceite

- [ ] `/saiba-mais` mostra só o título, a frase de abertura e os cartões, sem "Fale com a Casa"
- [ ] `/saiba-mais#contato` leva a `/saiba-mais/casa-azul#contato`
- [ ] O link "Fale com a Casa" do rodapé continua indo para o contato da Casa Azul
- [ ] Os subgrupos são estáticos, sem chamada à API, e o build passa com o backend desligado
- [ ] O Admin não tem mais "Saiba mais", e `/api/saiba-mais/` responde 404
- [ ] `migrate` do zero funciona com a `0008`
- [ ] `/saiba-mais/forum-economia-solidaria` no ar, com texto validado, na navegação, na índice e no sitemap
- [ ] A guarda falha se a página da ITES/IFRJ, da Economia Solidária ou do Fórum sair, ou se o crédito da ITES sumir
- [ ] README com a seção "Páginas institucionais do Saiba mais"
- [ ] PR #81 e #82 fechados; #75 fechado como "not planned"; #71 atualizado
- [ ] HU22 com quatro subgrupos; HU23/RF22 retirados da especificação de requisitos

## Fora do escopo

- **Mudar o texto dos subgrupos que já existem.** Fica com o #74, já com a correção de autoria.
- **Dados da Casa vindos do Admin** (o antigo plano do `GET /api/institucional/`). Ficam no código, pelo mesmo motivo.
- **O acordo com a Casa Azul e um termo adicional na licença.** Ver "Até onde a proteção vai". Cabe à ITES e ao IFRJ decidir.
- **Apagar as branches** `feat/saiba-mais-conteudo-da-api` e `feat/saiba-mais-conteudo-inicial`. Podem ficar como referência até o fim da Sprint 3.

## Riscos

- **A `0006` importa o módulo do modelo.** Se alguém apagar `rede/models/secao_saiba_mais.py` inteiro "para limpar", o CI quebra no `migrate`. O comentário na função e o teste de `migrate` do zero protegem isso.
- **Migration de outro branch com o mesmo prefixo.** Hoje nenhum branch aberto do backend tem `0008`. Conferir de novo antes do merge (invariante 3.3 do `sharp-review`).
- **Texto do Fórum atrasar.** O PR C fica parado, mas nada mais depende dele. O que não pode acontecer é entrar com texto provisório para fechar a sprint.
- **Casa Azul sem desenvolvedor depois da passagem.** Com tudo estático, inclusive a página da Casa, até trocar o telefone dela exige um PR. A equipe aceitou esse preço. O README do PR D precisa dizer com clareza onde fica cada dado (`lib/casa.ts` para o contato) e como abrir o PR, para que qualquer pessoa que programe consiga fazer a mudança sem conhecer o projeto.
- **Volta do pedido de editar pelo Admin.** Se a Casa Azul pedir de novo para editar textos pelo Admin, o caminho está documentado nas branches fechadas, no `PRD_Saiba_Mais_Conteudo_da_API_v1.md` (#81) e no backend #60. Reabrir isso é uma decisão nova, não uma correção.

## Questões em aberto

1. **Texto do Fórum:** quem envia (o próprio Fórum ou a Casa Azul) e quem valida. Confirmar também o nome no cartão, o slug e a posição na ordem.
2. **Acordo sobre as páginas institucionais:** se a ITES e o IFRJ vão formalizar a manutenção das páginas da ITES/IFRJ e da Economia Solidária, e de que forma (termo de passagem ou termo adicional na licença).
