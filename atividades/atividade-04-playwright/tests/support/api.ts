import { APIRequestContext, expect } from '@playwright/test';
import { Usuario } from './data';

// A API é usada SOMENTE para preparar e limpar dados (pré-condições).
// As ações principais de cada cenário acontecem pela interface web.
export const API_URL = process.env.API_URL ?? 'https://serverest.dev';

export async function criarUsuarioApi(request: APIRequestContext, u: Usuario): Promise<string> {
  const res = await request.post(`${API_URL}/usuarios`, {
    data: { nome: u.nome, email: u.email, password: u.password, administrador: String(u.administrador) },
  });
  expect(res.status(), 'cadastro de usuário via API').toBe(201);
  return (await res.json())._id as string;
}

export async function loginApi(request: APIRequestContext, email: string, password: string): Promise<string> {
  const res = await request.post(`${API_URL}/login`, { data: { email, password } });
  expect(res.status(), 'login via API').toBe(200);
  return (await res.json()).authorization as string;
}

export async function excluirUsuarioPorEmail(request: APIRequestContext, email: string) {
  const busca = await request.get(`${API_URL}/usuarios`, { params: { email } });
  const usuarios = ((await busca.json()).usuarios ?? []) as { _id: string }[];
  for (const u of usuarios) {
    await request.delete(`${API_URL}/usuarios/${u._id}`);
  }
}

export async function excluirProdutoPorNome(request: APIRequestContext, nome: string, token: string) {
  const busca = await request.get(`${API_URL}/produtos`, { params: { nome } });
  const produtos = ((await busca.json()).produtos ?? []) as { _id: string }[];
  for (const p of produtos) {
    await request.delete(`${API_URL}/produtos/${p._id}`, { headers: { Authorization: token } });
  }
}
