import { Page } from '@playwright/test';

export class CadastroUsuarioPage {
  constructor(private readonly page: Page) {}

  async abrir() {
    await this.page.goto('/cadastrarusuarios');
  }

  async cadastrar(nome: string, email: string, senha: string, administrador = false) {
    await this.page.getByTestId('nome').fill(nome);
    await this.page.getByTestId('email').fill(email);
    await this.page.getByTestId('password').fill(senha);
    if (administrador) {
      await this.page.getByTestId('checkbox').check();
    }
    await this.page.getByTestId('cadastrar').click();
  }
}
