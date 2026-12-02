// Configuração compartilhada entre os cenários.
// A URL da API vem da variável de ambiente BASE_URL (padrão: ambiente local).
// Exemplo: k6 run -e BASE_URL=http://localhost:3000 src/cenario1-carga-inicial.js
export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// Proteção exigida pela atividade: nunca testar a instância pública.
if (BASE_URL.includes('serverest.dev')) {
  throw new Error(
    'Testes de carga NÃO devem ser executados contra serverest.dev. Use o ServeRest local.'
  );
}

// Critérios de desempenho (justificativas no relatório).
export const THRESHOLDS = {
  // 99% ou mais das requisições devem ter sucesso (menos de 1% de falhas)
  http_req_failed: ['rate<0.01'],
  // média abaixo de 200 ms e 95% das requisições abaixo de 500 ms (ambiente local)
  http_req_duration: ['avg<200', 'p(95)<500'],
  // 99% ou mais dos checks devem passar
  checks: ['rate>0.99'],
};

export const ENDPOINTS = ['/produtos', '/usuarios'];
