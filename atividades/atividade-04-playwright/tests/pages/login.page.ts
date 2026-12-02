import { Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async abrir() {
    await this.page.goto('/login');
  }

  async entrar(email: string, senha: string) {
    await this.page.getByTestId('email').fill(email);
    await this.page.getByTestId('senha').fill(senha);
    await this.page.getByTestId('entrar').click();
  }
}
