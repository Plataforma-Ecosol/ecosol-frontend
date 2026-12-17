# Relatório de execução dos testes

| Item | Valor |
| --- | --- |
| Data | 15/12/2026, às 14:29 |
| Responsável | Jean Macedo |
| Commit testado | ecosol-frontend `fa5f49e` e ecosol-backend `f86a201`, os dois da `staging` |
| Ambiente | Docker local (`ecosol-infra`) |
| Sistema operacional | Windows 11 Pro |
| Navegador | Chromium 160.0.8195.19 |
| Playwright | 1.66.0 |

Os casos estão descritos em [casos-de-teste.md](casos-de-teste.md).

## Resultados

| ID | Resultado esperado | Resultado obtido | Status | Evidência |
| --- | --- | --- | --- | --- |
| CT01 | Mensagem de sucesso; o coletivo está na listagem | Mensagem de sucesso; o coletivo apareceu na listagem | Aprovado | [CT01.png](evidencias/CT01.png) |
| CT02 | Mensagem "O limite é 5 MB."; o coletivo não está na listagem | Mensagem "A foto tem 5,0 MB. O limite é 5 MB."; o coletivo não apareceu na listagem | Aprovado | [CT02.png](evidencias/CT02.png) |
| CT03 | Mensagem "Coletivo com este Slug já existe."; o coletivo não está na listagem | Mensagem "Coletivo com este Slug já existe." no campo; o coletivo não apareceu na listagem | Aprovado | [CT03.png](evidencias/CT03.png) |
| CT04 | Mensagem de sucesso; o evento aparece em "Próximos" | Mensagem de sucesso; o evento apareceu em "Próximos" | Aprovado | [CT04.png](evidencias/CT04.png) |
| CT05 | Mensagem de sucesso | Mensagem de sucesso | Aprovado | [CT05.png](evidencias/CT05.png) |
| CT06 | Mensagem dizendo que o fim não pode ser anterior ao início; o evento não está na listagem | Mensagem `Restrição "evento_data_fim_apos_inicio" foi violada.`; o evento não apareceu na listagem | **Reprovado** | [CT06.png](evidencias/CT06.png) |
| CT07 | Mostra "1 coletivo." e só "Teste Pão da Terra" | Mostrou "1 coletivo." e só "Teste Pão da Terra" | Aprovado | [CT07.png](evidencias/CT07.png) |
| CT08 | Mostra "Nenhum coletivo encontrado." | Mostrou "Nenhum coletivo encontrado." | Aprovado | [CT08.png](evidencias/CT08.png) |
| CT09 | Status 200 e "Nenhum coletivo encontrado.", sem página de erro | Status 200 e "Nenhum coletivo encontrado.", sem página de erro | Aprovado | [CT09.png](evidencias/CT09.png) |

## Totais

| Executados | Não executados | Aprovados | Reprovados |
| --- | --- | --- | --- |
| 9 | 0 | 8 | 1 |

## Falhas

### CT06: a mensagem não explica o erro

- **O que aconteceu:** o sistema recusou o evento com fim um minuto antes do início e não gravou nada, mas mostrou a mensagem `Restrição "evento_data_fim_apos_inicio" foi violada.`
- **O que era esperado:** uma mensagem dizendo que o fim não pode ser anterior ao início (HU15, cenário 2).
- **Print:** [CT06.png](evidencias/CT06.png)

A falha não foi corrigida. Por causa dela, `npx playwright test` termina com código de erro.

## Execuções anteriores

Este relatório traz a última de três execuções feitas no mesmo dia. Nas duas primeiras, o sistema testado era o mesmo, e só os scripts mudaram depois:

1. Na primeira, o CT03 e o CT06 reprovaram. No CT03, o defeito era do script: o Admin preenche o slug sozinho a partir do nome, e o texto gerado se juntou ao que o teste digitou. O slug enviado não era repetido, e o sistema o aceitou. A digitação do slug foi corrigida, e o resultado esperado não mudou.
2. Na segunda, só o CT06 reprovou. O print do CT02 não mostrava a mensagem de erro, que fica mais abaixo na página. O script passou a rolar até ela antes do print.

## Relatório completo

Na raiz do `ecosol-frontend`:

```
npx playwright show-report docs/testes/evidencias/playwright-report
```
