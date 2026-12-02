import { test as base, expect, Page } from '@playwright/test';
import { gerarUsuario, Usuario } from './data';
import { criarUsuarioApi, excluirUsuarioPorEmail, excluirProdutoPorNome, loginApi } from './api';
import { LoginPage } from '../pages/login.page';

type Fixtures = {
  /** Administrador criado via API (pré-condição) e removido ao final do teste. */
  adminUser: Usuario;
  /** Nomes de produtos criados no teste; são excluídos via API ao final. */
  produtosParaLimpar: string[];
  /** Página já autenticada como administrador (login feito pela interface). */
  adminPage: Page;
};

export const test = base.extend<Fixtures>({
  adminUser: async ({ request }, use) => {
    const admin = gerarUsuario(true);
    await criarUsuarioApi(request, admin);
    await use(admin);
    await excluirUsuarioPorEmail(request, admin.email);
  },

  produtosParaLimpar: async ({ request, adminUser }, use) => {
    const nomes: string[] = [];
    await use(nomes);
    // Limpeza: remove os produtos criados antes de o admin ser excluído.
    const token = await loginApi(request, adminUser.email, adminUser.password);
    for (const nome of nomes) {
      await excluirProdutoPorNome(request, nome, token);
    }
  },

  adminPage: async ({ page, adminUser, produtosParaLimpar }, use) => {
    void produtosParaLimpar; // garante a ordem de limpeza (produtos antes do admin)
    const login = new LoginPage(page);
    await login.abrir();
    await login.entrar(adminUser.email, adminUser.password);
    await expect(page).toHaveURL(/\/admin\/home/);
    await use(page);
  },
});

export { expect };
