# Casos de teste

## Requisitos selecionados

| História | Critério de aceitação usado |
| --- | --- |
| **HU12:** Como membro da equipe da Casa Paul Singer, quero cadastrar, consultar, editar e excluir coletivos, para manter o cadastro da rede atualizado depois de cada entrevista. | **Cen. 2:** slug repetido é recusado, com o erro no campo, sem gravar nada. **Cen. 3:** foto de exatamente 5 MB é aceita; acima disso é recusada com a mensagem do limite. |
| **HU15:** Como membro da equipe da Casa Paul Singer, quero cadastrar eventos com uma galeria de imagens ordenada, para divulgar a agenda da rede. | **Cen. 1:** evento futuro e ativo aparece na aba "Próximos". **Cen. 2:** fim anterior ao início é recusado, com mensagem dizendo isso, sem gravar nada. |
| **HU04:** Como visitante do portal (sem login), quero filtrar os coletivos por categoria e bairro e compartilhar o endereço da listagem filtrada, para achar coletivos do tipo e do lugar que me interessam e mandar essa lista a outra pessoa. | **Cen. 1:** aparecem só os coletivos da categoria e do bairro escolhidos. **Cen. 5:** link com categoria que não existe mostra a lista vazia, sem página de erro. |

## Casos de teste

**Pré-condições de todos:** aplicação rodando no Docker local e massa de teste carregada. **CT01 a CT06:** além disso, usuário `equipe-e2e` autenticado no Admin.

### HU12: cadastrar coletivo

| Campo | CT01 | CT02 | CT03 |
| --- | --- | --- | --- |
| Requisito | HU12, cen. 3 | HU12, cen. 3 | HU12, cen. 2 |
| Objetivo | Aceitar foto no limite | Recusar foto logo acima do limite | Recusar slug repetido |
| Tipo | Válido | Inválido | Inválido |
| Técnica | Valor-limite: limite superior interno | Valor-limite: limite superior externo | Classe de equivalência inválida: slug já usado |
| Pré-condição própria | Nenhuma | Nenhuma | Existe um coletivo com o slug `e2e-pao-da-terra` |
| Dados de entrada | Nome e slug únicos; foto de 5.242.880 bytes | Nome e slug únicos; foto de 5.242.881 bytes | Nome "Teste Slug Repetido"; slug `e2e-pao-da-terra` |
| Passos | 1. Abrir Coletivos, adicionar. 2. Preencher nome e slug. 3. Enviar a foto. 4. Clicar em "Salvar". 5. Buscar o coletivo na listagem. | Os mesmos do CT01 | 1. Abrir Coletivos, adicionar. 2. Preencher nome e slug. 3. Clicar em "Salvar". 4. Buscar o nome na listagem. |
| Resultado esperado | Mensagem de sucesso; o coletivo está na listagem | Mensagem "O limite é 5 MB."; o coletivo não está na listagem | Mensagem "Coletivo com este Slug já existe."; o coletivo não está na listagem |

### HU15: cadastrar evento

Início sempre em 20/12/2030, às 14:00.

| Campo | CT04 | CT05 | CT06 |
| --- | --- | --- | --- |
| Requisito | HU15, cen. 1 | HU15, cen. 2 | HU15, cen. 2 |
| Objetivo | Publicar evento válido na agenda | Aceitar fim igual ao início | Recusar fim antes do início |
| Tipo | Válido | Válido | Inválido |
| Técnica | Classe de equivalência válida: fim depois do início | Valor-limite: limite interno | Valor-limite: limite externo |
| Dados de entrada | Fim no mesmo dia, às 18:00 | Fim no mesmo dia, às 14:00 | Fim no mesmo dia, às 13:59 |
| Passos | 1. Abrir Eventos, adicionar. 2. Preencher título, slug, início e fim. 3. Clicar em "Salvar". 4. Abrir a agenda do site e buscar o título. | 1 a 3 do CT04 | 1 a 3 do CT04. 4. Buscar o título na listagem do Admin. |
| Resultado esperado | Mensagem de sucesso; o evento aparece em "Próximos" | Mensagem de sucesso | Mensagem dizendo que o fim não pode ser anterior ao início; o evento não está na listagem |

### HU04: filtrar coletivos

| Campo | CT07 | CT08 | CT09 |
| --- | --- | --- | --- |
| Requisito | HU04, cen. 1 | HU04, cen. 1 | HU04, cen. 5 |
| Objetivo | Mostrar só os coletivos da categoria e do bairro | Informar quando nada atende aos dois filtros | Abrir link com categoria que não existe |
| Tipo | Válido | Válido | Inválido |
| Técnica | Classe de equivalência válida: combinação com resultado | Classe de equivalência válida: combinação sem resultado | Classe de equivalência inválida: categoria inexistente |
| Dados de entrada | Categoria "Teste Alimentação"; bairro "Teste Fonseca" | Categoria "Teste Artesanato"; bairro "Teste Icaraí" | Endereço `/coletivos?categoria=999999` |
| Passos | 1. Abrir `/coletivos`. 2. Abrir "Filtros". 3. Escolher categoria e bairro. 4. Clicar em "Ver resultados". | Os mesmos do CT07 | 1. Abrir o endereço. |
| Resultado esperado | Mostra "1 coletivo." e só "Teste Pão da Terra" | Mostra "Nenhum coletivo encontrado." | Status 200 e "Nenhum coletivo encontrado.", sem página de erro |
