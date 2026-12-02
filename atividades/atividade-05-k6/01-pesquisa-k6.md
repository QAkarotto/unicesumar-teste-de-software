# Parte 1 — Pesquisa sobre k6

Fonte principal: documentação oficial do k6 (https://grafana.com/docs/k6/latest/).

## 1. Finalidade dos testes de desempenho e diferença para testes funcionais

Testes de desempenho verificam **como** o sistema se comporta sob uso: tempo de resposta, vazão (requisições por segundo), estabilidade e consumo de recursos. O objetivo é descobrir se a aplicação atende critérios de qualidade não funcionais antes que usuários reais sofram com lentidão ou falhas.

Os **testes de carga** simulam um volume esperado de usuários simultâneos e observam as métricas ao longo do tempo. Já os **testes funcionais** verificam **se** o sistema faz a coisa certa (regras de negócio, status e conteúdo corretos), normalmente com uma única requisição ou usuário por vez. Um endpoint pode passar em todos os testes funcionais e ainda ficar lento ou falhar quando 100 pessoas o usam ao mesmo tempo.

## 2. Usuários virtuais (VUs)

VUs são instâncias que executam, em paralelo, a função padrão do script (`default function`) em loop, como se fossem usuários reais. Cada VU roda suas iterações de forma independente. Quanto mais VUs, mais requisições simultâneas são geradas e maior a carga sobre a API. A carga também depende do tempo de pausa (`sleep`) entre iterações: com `sleep(1)`, cada VU gera poucas requisições por segundo; sem pausa, cada VU dispara requisições o mais rápido possível.

## 3. `checks` x `thresholds`

- **`checks`** são validações feitas **por requisição/resposta** (ex.: status 200, corpo contém um campo). Funcionam como asserts que **não interrompem** o teste: o resultado aparece como a porcentagem de checks aprovados.
- **`thresholds`** são **critérios de aprovação do teste como um todo**, definidos sobre métricas agregadas (ex.: `p(95)<500`, `rate<0.01`). Se algum threshold for violado, o k6 marca o teste como **falho** e termina com código de saída diferente de zero (útil em CI).

Em resumo: checks validam respostas individuais; thresholds decidem se o desempenho geral é aceitável.

## 4. Métricas

- **`http_req_duration`**: tempo total de uma requisição HTTP (envio + espera do servidor + recebimento da resposta), medido em milissegundos. É a principal métrica de tempo de resposta.
- **`http_req_failed`**: taxa (0 a 1) de requisições que **falharam**, isto é, que não retornaram sucesso conforme o critério do k6 (erro de rede ou status fora do esperado).
- **`http_reqs`**: **total** de requisições HTTP geradas, acompanhado da taxa por segundo. Indica o volume de carga gerado.

## 5. Importância do percentil 95 (p95)

O p95 é o valor abaixo do qual ficam 95% das requisições; só os 5% mais lentos ficam acima dele. A média pode esconder problemas porque algumas respostas muito lentas são diluídas por muitas rápidas. O p95 mostra a experiência da grande maioria dos usuários, incluindo os casos lentos, sem ser distorcido por um único valor extremo (como o máximo seria). Por isso é muito usado em thresholds e SLAs.

## Fontes consultadas

- https://grafana.com/docs/k6/latest/
- https://grafana.com/docs/k6/latest/get-started/running-k6/ (VUs, `options`, `stages`)
- https://grafana.com/docs/k6/latest/using-k6/checks/ e https://grafana.com/docs/k6/latest/using-k6/thresholds/
- https://grafana.com/docs/k6/latest/using-k6/metrics/reference/ (métricas nativas)
- https://github.com/ServeRest/ServeRest#teste-de-carga (testar apenas em ambiente local)
