import { THRESHOLDS } from './config.js';
import { iteracao } from './helpers.js';

// Cenário 2 - Carga progressiva: 1 -> 5 -> 10 VUs e redução gradual (duração total: 90s).
export const options = {
  stages: [
    { duration: '10s', target: 1 },  // início com 1 VU
    { duration: '20s', target: 5 },  // sobe até 5 VUs
    { duration: '20s', target: 10 }, // sobe até 10 VUs
    { duration: '20s', target: 5 },  // reduz para 5 VUs
    { duration: '20s', target: 0 },  // reduz até 0
  ],
  thresholds: THRESHOLDS,
};

export default function () {
  iteracao();
}
