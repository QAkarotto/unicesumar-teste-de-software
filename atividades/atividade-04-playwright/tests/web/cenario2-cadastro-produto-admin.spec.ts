import { test, expect } from '../support/fixtures';
import { gerarProduto } from '../support/data';
import { ProdutoPage } from '../pages/produto.page';

test.describe('Cenário 2: cadastro de produto pelo administrador', () => {
  test('admin cadastra um produto e o encontra na listagem com os dados esperados', async ({
    adminPage,
    produtosParaLimpar,
  }) => {
    // Preparação: dados únicos e registro para limpeza
    const produto = gerarProduto();
    produtosParaLimpar.push(produto.nome);
    const produtoPage = new ProdutoPage(adminPage);

    // Ação principal: cadastro pela interface
    await produtoPage.abrirCadastro();
    await produtoPage.cadastrar(produto);

    // Listagem de produtos
    await produtoPage.abrirListagem();
    await expect(adminPage).toHaveURL(/\/admin\/listarprodutos/);

    // Verificação dos dados do produto cadastrado
    const linha = produtoPage.linhaDoProduto(produto.nome);
    await expect(linha).toBeVisible();
    await expect(linha).toContainText(produto.preco);
    await expect(linha).toContainText(produto.descricao);
    await expect(linha).toContainText(produto.quantidade);
  });
});
