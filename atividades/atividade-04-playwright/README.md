# Atividade 04 — Testes E2E com Playwright no ServeRest Front

Testes End-to-End (TypeScript) para https://front.serverest.dev/.

## Cenários
| Arquivo | Cenário |
|---|---|
| `tests/web/cenario1-cadastro-e-login.spec.ts` | Cadastra usuário pela interface, autentica e valida a área do perfil |
| `tests/web/cenario2-cadastro-produto-admin.spec.ts` | Admin (via fixture) cadastra produto e confere na listagem |
| `tests/web/cenario3-login-invalido.spec.ts` | Login inválido: mensagem de erro e acesso negado |

## Organização
- `tests/support/fixtures.ts`: fixture personalizada (`test.extend()`) com `adminUser` (admin criado via API), `produtosParaLimpar` e `adminPage` (página autenticada como administrador pela interface).
- `tests/support/data.ts`: geração de dados únicos (e-mails e nomes com UUID).
- `tests/support/api.ts`: chamadas de API usadas **apenas** para preparar e limpar dados.
- `tests/pages/`: page objects com as ações da interface (seletores `getByTestId`).

Cada teste cria os próprios dados e os remove ao final, portanto são independentes. Não há `waitForTimeout()`: apenas asserções com espera automática do Playwright.

## Pré-requisitos
- Node.js LTS

## Como executar
```bash
npm install
npx playwright install chromium
npm test
```
Com o navegador visível: `npm run test:headed`.
Relatório HTML: `npm run report`.

Variáveis opcionais: `BASE_URL` (front) e `API_URL` (API), por exemplo:
```bash
BASE_URL=http://localhost:3000 API_URL=http://localhost:3001 npm test
```

## Evidências
A saída do terminal e o relatório HTML da execução estão em `evidencias/`.
