# Atividade 05 — Testes de desempenho com k6 no ServeRest

## Estrutura

```
01-pesquisa-k6.md                 # respostas da Parte 1
02-relatorio.md                   # relatório comparativo (preencher com seus resultados)
src/config.js                     # BASE_URL, thresholds e endpoints
src/helpers.js                    # requisições + checks
src/cenario1-carga-inicial.js     # 1 VU, 30s
src/cenario2-carga-progressiva.js # stages 1 -> 5 -> 10 -> 0 VUs
resultados/                       # saídas (.txt e .json) e prints
```

## Pré-requisitos

1. **ServeRest local** (use uma das opções, nunca `serverest.dev`):
   ```bash
   npx serverest@latest
   # ou
   docker run -p 3000:3000 paulogoncalvesbh/serverest:latest
   ```
   Confirme em `http://localhost:3000` e `http://localhost:3000/status`.

2. **k6** (https://grafana.com/docs/k6/latest/set-up/install-k6/):
   - Windows: `winget install k6` (ou `choco install k6`)
   - macOS: `brew install k6`
   - Linux (Debian/Ubuntu): siga o repositório oficial descrito na documentação
   - Confirme: `k6 version`

## Como executar

Rode os comandos na raiz desta pasta, com o ServeRest ligado:

```bash
# Cenário 1 - carga inicial
k6 run --summary-export=resultados/cenario1-resumo.json src/cenario1-carga-inicial.js | tee resultados/cenario1-saida.txt

# Cenário 2 - carga progressiva
k6 run --summary-export=resultados/cenario2-resumo.json src/cenario2-carga-progressiva.js | tee resultados/cenario2-saida.txt
```

Para mudar a URL da API sem alterar o código:

```bash
k6 run -e BASE_URL=http://localhost:3000 src/cenario1-carga-inicial.js
```

> No PowerShell, `tee` pode ser `| Tee-Object resultados/cenario1-saida.txt`.
> Se rodar o k6 via Docker, use `-e BASE_URL=http://host.docker.internal:3000`.

`--summary-export` salva um JSON com todas as métricas; o `tee` salva o texto do terminal. Use os dois como evidência.

Enquanto o teste roda, abra `http://localhost:3000/status` (disponível só localmente) para acompanhar CPU, memória, tempo de resposta e RPS do ServeRest, e tire prints.

## Observações

- O script lança erro se `BASE_URL` apontar para `serverest.dev`.
- Cada VU faz uma pausa de 1s entre iterações, mantendo o volume controlado (sem teste de estresse).
- O ServeRest guarda dados em memória; reinicie-o entre execuções para partir do mesmo estado.
