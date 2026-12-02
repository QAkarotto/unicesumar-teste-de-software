import { test, expect } from '@playwright/test';
import { gerarUsuario } from '../support/data';
import { LoginPage } from '../pages/login.page';

test.describe('Cenário 3: autenticação com credenciais inválidas', () => {
  test('exibe mensagem de erro e não permite acesso à área autenticada', async ({ page }) => {
    const inexistente = gerarUsuario(false); // e-mail único que não existe na base
    const login = new LoginPage(page);

    await login.abrir();
    await login.entrar(inexistente.email, inexistente.password);

    // Mensagem de erro apresentada
    await expect(page.getByText('Email e/ou senha inválidos')).toBeVisible();

    // Permanece na tela de login
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByTestId('entrar')).toBeVisible();

    // Tentativa de acessar a área autenticada diretamente não é permitida
    await page.goto('/admin/home');
    await expect(page).not.toHaveURL(/\/admin\/home/);
    await expect(page.getByTestId('entrar')).toBeVisible();
  });
});
