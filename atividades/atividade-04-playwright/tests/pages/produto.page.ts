import { Page, expect } from '@playwright/test';

export class ProdutoPage {
  constructor(private readonly page: Page) {}

  async abrirCadastro() {
    await this.page.goto('/admin/cadastrarprodutos');
  }

  async cadastrar(p: { nome: string; preco: string; descricao: string; quantidade: string }) {
    await this.page.getByTestId('nome').fill(p.nome);
    await this.page.getByTestId('preco').fill(p.preco);
    await this.page.getByTestId('descricao').fill(p.descricao);
    await this.page.getByTestId('quantity').fill(p.quantidade);
    await this.page.getByRole('button', { name: 'Cadastrar' }).click();
    // O site redireciona para a listagem quando o cadastro é concluído
    await expect(this.page).toHaveURL(/\/admin\/listarprodutos/);
  }

  async abrirListagem() {
    await this.page.goto('/admin/listarprodutos');
  }

  linhaDoProduto(nome: string) {
    return this.page.getByRole('row').filter({ hasText: nome });
  }
}