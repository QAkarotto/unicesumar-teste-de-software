import http from 'k6/http';
import { check, sleep } from 'k6';
import { BASE_URL, ENDPOINTS } from './config.js';

// Executa uma iteração: GET nos dois endpoints, com checks e pausa entre iterações.
export function iteracao() {
  for (const caminho of ENDPOINTS) {
    const res = http.get(`${BASE_URL}${caminho}`, {
      tags: { endpoint: caminho },
    });

    check(res, {
      [`${caminho} - status é 200`]: (r) => r.status === 200,
      [`${caminho} - corpo contém "quantidade"`]: (r) => {
        try {
          return r.json('quantidade') !== undefined;
        } catch (e) {
          return false;
        }
      },
      [`${caminho} - resposta em menos de 500 ms`]: (r) => r.timings.duration < 500,
    });
  }
  // Pausa de 1s simula o tempo de "pensar" do usuário e mantém o volume controlado.
  sleep(1);
}
