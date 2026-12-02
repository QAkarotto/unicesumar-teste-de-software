import { test, expect } from '@playwright/test';
import { gerarUsuario } from '../support/data';
import { excluirUsuarioPorEmail } from '../support/api';
import { CadastroUsuarioPage } from '../pages/cadastro-usuario.page';
import { LoginPage } from '../pages/login.page';

test.describe('Cenário 1: cadastro e autenticação de usuário', () => {
  const usuario = gerarUsuario(false);

  test.afterEach(async ({ request }) => {
    await excluirUsuarioPorEmail(request, usuario.email);
  });

  test('cadastra um usuário pela interface e autentica com as credenciais criadas', async ({ page, context }) => {
    // Cadastro pela interface
    const cadastro = new CadastroUsuarioPage(page);
    await cadastro.abrir();
    await cadastro.cadastrar(usuario.nome, usuario.email, usuario.password);
    await expect(page).toHaveURL(/\/home/);

    // Encerra a sessão aberta após o cadastro para testar o login de fato
    await context.clearCookies();
    await page.evaluate(() => window.localStorage.clear());

    // Autenticação pela interface
    const login = new LoginPage(page);
    await login.abrir();
    await login.entrar(usuario.email, usuario.password);

    // Área do perfil: usuário comum cai na home de cliente, não na área admin
    await expect(page).toHaveURL(/\/home$/);
    await expect(page).not.toHaveURL(/\/admin/);
    await expect(page.getByTestId('entrar')).toHaveCount(0);
  });
});
