# Relatório — Testes de desempenho com k6 no ServeRest

## 1. Ambiente

- ServeRest: via npx (`npx serverest@latest`), em `http://localhost:3000`
- k6: versão k6.exe v2.4.0 (commit/dd9395906d, go1.26.11, windows/amd64)
- Máquina: Windows, CPU 11th Gen Intel(R) Core(TM) i5-1145G7 @ 2.60GHz (1.50 GHz), RAM 16,0 GB (utilizável: 15,6 GB) (k6 e ServeRest na mesma máquina)

## 2. Critérios (thresholds) e justificativas

| Métrica | Critério | Justificativa |
|---|---|---|
| `http_req_failed` | `rate<0.01` | Endpoints GET simples, em ambiente local e com carga baixa, não devem falhar; tolera-se menos de 1% para ruídos pontuais. |
| `http_req_duration` (média) | `avg<200` | Consultas simples sobre dados em memória, sem rede externa, devem responder rapidamente. |
| `http_req_duration` (p95) | `p(95)<500` | Garante que 95% dos usuários tenham resposta em até meio segundo, margem confortável para caso local. |
| `checks` | `rate>0.99` | Quase todas as respostas devem ter status 200, corpo esperado e tempo aceitável. |

## 3. Resultados

| Indicador | Cenário 1 (carga inicial) | Cenário 2 (progressiva) |
|---|---|---|
| Usuários virtuais | 1 | 1 → 5 → 10 → 0 (máx. 10) |
| Duração | 30s (execução real: 30,4 s) | 90s (stages; ≈ 91 s de execução) |
| Total de requisições (`http_reqs`) | 60 | 840 |
| Requisições por segundo | 1,97 req/s | 9,24 req/s |
| Tempo médio (`http_req_duration` avg) | 4,72 ms | 3,29 ms |
| p95 | 6,94 ms | 5,30 ms |
| Máximo | 22,16 ms | 16,85 ms |
| Taxa de falhas (`http_req_failed`) | 0,00% (0 de 60) | 0,00% (0 de 840) |
| Checks aprovados | 100% (180 de 180) | 100% (2520 de 2520) |
| Threshold `http_req_failed` | ✓ | ✓ |
| Threshold `http_req_duration` | ✓ (avg 4,72 ms < 200; p95 6,94 ms < 500) | ✓ (avg 3,29 ms < 200; p95 5,30 ms < 500) |
| Threshold `checks` | ✓ | ✓ |

## 3.1 Observações sobre o Cenário 1

Com 1 VU e `sleep(1)`, foram 30 iterações (2 requisições cada, uma por endpoint), totalizando 60 requisições em cerca de 30 s. Todas retornaram 200 e todos os 180 checks passaram. O tempo médio (4,72 ms) e o p95 (6,94 ms) ficaram muito abaixo dos limites definidos (200 ms e 500 ms). O máximo (22,16 ms) mostra pequena variação pontual, sem impacto no p95. Esse resultado serve de **linha de base** para comparar com o Cenário 2.

## 4. Evidências

- `resultados/cenario1-saida.txt` e `resultados/cenario1-resumo.json`
- `resultados/cenario2-saida.txt` e `resultados/cenario2-resumo.json`
- Prints: terminal do Cenário 1 (resumo completo), terminal do Cenário 2 e página `/status` do ServeRest (mostrando o aumento de requisições por segundo no pico do Cenário 2)
- Observação: na página `/status` os indicadores de CPU e memória (heap) não foram exibidos (apareciam como "- %" / vazios), portanto a análise usa apenas tempo de resposta e requisições por segundo, que a página mostrou.

## 3.2 Observações sobre o Cenário 2

Com `stages` de 1 → 5 → 10 → 5 → 0 VUs, foram 420 iterações e 840 requisições (2 por iteração), a 9,24 req/s em média. Todas retornaram 200 e os 2520 checks passaram. Os três thresholds foram atendidos. Na página `/status`, o gráfico de requisições por segundo chegou perto de 20 req/s no pico (10 VUs fazendo 2 requisições por segundo cada), enquanto o tempo de resposta permaneceu na casa de poucos milissegundos.

## 5. Análise

**Efeito do aumento de carga:** a carga cresceu de 1 para até 10 VUs e a vazão média subiu de 1,97 para 9,24 req/s (cerca de 4,7 vezes), acompanhando o número de usuários virtuais, já que cada VU executa uma iteração por segundo (`sleep(1)`). Mesmo assim, o desempenho não piorou: a média foi de 4,72 ms para 3,29 ms, o p95 de 6,94 ms para 5,30 ms e o máximo de 22,16 ms para 16,85 ms, sem nenhuma falha (0 de 840 requisições) e com todos os checks aprovados. Ou seja, até 10 VUs o ServeRest local não mostrou sinais de degradação: o tempo de resposta ficou estável e a vazão cresceu de forma proporcional à carga. A pequena queda nos tempos do Cenário 2 não significa que mais carga deixa a API mais rápida. Ela deve ser atribuída à variação normal entre execuções e a efeitos de aquecimento (primeiras conexões e primeiras requisições no Cenário 1, que teve menos requisições para diluir esses custos). Como a diferença é de poucos milissegundos, não deve ser interpretada como melhora real.

**Limitações na interpretação:**
- ServeRest e k6 rodaram na mesma máquina, disputando CPU e memória, e o tráfego foi em `localhost`, sem latência de rede real.
- A carga máxima (10 VUs com pausa de 1 s) é baixa, cerca de 20 req/s no pico. O teste não busca o limite do sistema (não é teste de estresse), então não permite concluir até quantos usuários o ServeRest suporta.
- Os testes foram curtos (30 s e cerca de 90 s) e executados uma única vez; os valores variam entre rodadas e dependem do hardware usado.
- Foram testados apenas dois endpoints GET, com dados em memória. Operações de escrita (POST, PUT, DELETE) ou autenticação podem se comportar de forma diferente.
- A página `/status` não exibiu CPU e memória nesta execução, então não foi possível relacionar a carga ao consumo de recursos.
- O ServeRest não foi reiniciado entre os cenários, por isso o gráfico de `/status` mostra os dois testes em sequência.
- Os thresholds foram definidos para ambiente local e são folgados em relação aos valores obtidos; em outro ambiente, os critérios deveriam ser revistos.

## 6. Conclusão técnica

Nos dois cenários o ServeRest, executado localmente, respondeu corretamente a todas as requisições aos endpoints `GET /produtos` e `GET /usuarios`. Todos os checks e thresholds foram aprovados (falhas de 0%, p95 abaixo de 7 ms, muito abaixo do limite de 500 ms). O aumento de 1 para 10 VUs multiplicou a vazão sem prejudicar o tempo de resposta, o que indica que, nesse perfil de carga controlada, a API se comporta de forma estável. Os resultados valem apenas para o ambiente, o volume e as condições testadas. Como próximos passos, seria possível aumentar gradualmente a carga (de forma controlada e apenas em ambiente local), incluir endpoints de escrita e acompanhar CPU e memória para identificar o ponto em que o desempenho começa a degradar.
