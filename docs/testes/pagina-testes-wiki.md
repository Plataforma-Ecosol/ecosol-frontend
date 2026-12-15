# Testes

Testes de ponta a ponta da Plataforma Ecosol, feitos com o Playwright, para três funcionalidades: cadastrar coletivo (HU12), cadastrar evento (HU15) e filtrar coletivos (HU04).

## Documentos e scripts

- [Requisitos e casos de teste](https://github.com/Plataforma-Ecosol/ecosol-frontend/blob/staging/docs/testes/casos-de-teste.md)
- Scripts:
  - [coletivo.spec.ts](https://github.com/Plataforma-Ecosol/ecosol-frontend/blob/staging/tests/coletivo.spec.ts): CT01 a CT03
  - [evento.spec.ts](https://github.com/Plataforma-Ecosol/ecosol-frontend/blob/staging/tests/evento.spec.ts): CT04 a CT06
  - [filtro.spec.ts](https://github.com/Plataforma-Ecosol/ecosol-frontend/blob/staging/tests/filtro.spec.ts): CT07 a CT09
- [Relatório de execução e evidências](https://github.com/Plataforma-Ecosol/ecosol-frontend/blob/staging/docs/testes/relatorio-de-execucao.md)

## Como executar

Os comandos rodam na raiz do `ecosol-frontend`, com o Docker Desktop aberto. Os testes rodam só contra o Docker local, nunca contra a homologação.

1. Instalar:

   ```
   npm install
   npx playwright install chromium
   ```

2. Subir a aplicação e esperar `http://localhost:3000` e `http://localhost:8001/health/` responderem:

   ```
   docker compose -f ../../ecosol-infra/docker-compose.yml up --build -d
   ```

3. Carregar a massa de teste, antes de abrir `/coletivos` no navegador. A saída deve terminar com "Massa de teste pronta.":

   ```
   docker compose -f ../../ecosol-infra/docker-compose.yml cp tests/massa-de-teste.py backend:/tmp/massa.py
   docker compose -f ../../ecosol-infra/docker-compose.yml exec -T backend sh -c "python manage.py shell < /tmp/massa.py"
   ```

4. Executar:

   ```
   npx playwright test
   ```

Para repetir a execução, voltar ao passo 3.
