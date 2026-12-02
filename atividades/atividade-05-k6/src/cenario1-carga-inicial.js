import { THRESHOLDS } from './config.js';
import { iteracao } from './helpers.js';

// Cenário 1 - Carga inicial: 1 VU durante 30 segundos.
export const options = {
  vus: 1,
  duration: '30s',
  thresholds: THRESHOLDS,
};

export default function () {
  iteracao();
}
