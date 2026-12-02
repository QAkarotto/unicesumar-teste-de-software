import { randomUUID } from 'crypto';

export type Usuario = { nome: string; email: string; password: string; administrador: boolean };

const sufixo = () => randomUUID().split('-')[0];

// Gera dados únicos a cada chamada, evitando conflito entre execuções e entre testes.
export function gerarUsuario(administrador = false): Usuario {
  const id = sufixo();
  return {
    nome: `Usuario E2E ${id}`,
    email: `e2e.${Date.now()}.${id}@teste.com`,
    password: `Senha@${id}`,
    administrador,
  };
}

export function gerarProduto() {
  const id = sufixo();
  return {
    nome: `Produto E2E ${id}`,
    preco: '250',
    descricao: `Descricao E2E ${id}`,
    quantidade: '10',
  };
}
