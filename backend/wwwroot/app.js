const urlBase = 'http://localhost:5000/api';

const inputNomeCategoria  = document.getElementById('cat-name');
const botaoCriarCategoria = document.getElementById('btn-add-category');
const inputNomeProduto    = document.getElementById('prod-name');
const inputPrecoProduto   = document.getElementById('prod-price');
const selectCategoria     = document.getElementById('prod-category');
const botaoCriarProduto   = document.getElementById('btn-add-product');
const inputIdBusca        = document.getElementById('search-id');
const botaoBuscar         = document.getElementById('btn-search');
const resultadoBusca      = document.getElementById('search-result');
const listagemCategorias  = document.getElementById('categories-list');
const corpoTabela         = document.getElementById('product-tbody');
const botaoAtualizarCats  = document.getElementById('btn-refresh-cats');
const botaoAtualizarProds = document.getElementById('btn-refresh-prods');
const notificacao         = document.getElementById('toast');

function exibirNotificacao(mensagem, tipo) {
  notificacao.textContent = mensagem;
  notificacao.className = `toast toast-${tipo === 'success' ? 'sucesso' : 'erro'}`;

  setTimeout(() => {
    notificacao.className = 'toast toast-oculto';
  }, 3000);
}

function formatarMoeda(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor);
}

function escaparHtml(texto) {
  const elemento = document.createElement('div');
  elemento.textContent = texto;
  return elemento.innerHTML;
}

async function criarCategoria() {
  const nome = inputNomeCategoria.value.trim();

  if (!nome) {
    exibirNotificacao('Informe o nome da categoria.', 'error');
    return;
  }

  try {
    const resposta = await fetch(`${urlBase}/category`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: nome })
    });

    if (!resposta.ok) {
      const mensagemErro = await resposta.text();
      exibirNotificacao(mensagemErro, 'error');
      return;
    }

    inputNomeCategoria.value = '';
    exibirNotificacao('Categoria cadastrada com sucesso!', 'success');
    carregarCategorias();
  } catch {
    exibirNotificacao('Erro ao conectar com a API.', 'error');
  }
}

async function carregarCategorias() {
  try {
    const resposta   = await fetch(`${urlBase}/category`);
    const categorias = await resposta.json();

    atualizarSelectCategorias(categorias);
    renderizarCategorias(categorias);
  } catch {
    exibirNotificacao('Erro ao carregar categorias.', 'error');
  }
}

function atualizarSelectCategorias(categorias) {
  selectCategoria.innerHTML = '<option value="">Selecione uma categoria...</option>';

  categorias.forEach(categoria => {
    const opcao = document.createElement('option');
    opcao.value = categoria.id;
    opcao.textContent = categoria.name;
    selectCategoria.appendChild(opcao);
  });
}

function renderizarCategorias(categorias) {
  if (categorias.length === 0) {
    listagemCategorias.innerHTML = '<p class="estado-vazio">Nenhuma categoria cadastrada.</p>';
    return;
  }

  listagemCategorias.innerHTML = '';

  categorias.forEach(categoria => {
    const chip = document.createElement('div');
    chip.className = 'chip-categoria';
    chip.innerHTML = `
      <div>
        <span class="chip-categoria-nome">${escaparHtml(categoria.name)}</span>
        <span class="chip-categoria-id"> #${categoria.id}</span>
      </div>
      <button class="btn btn-perigo" data-id="${categoria.id}">✕</button>
    `;

    chip.querySelector('button')
      .addEventListener('click', () => excluirCategoria(categoria.id, categoria.name));

    listagemCategorias.appendChild(chip);
  });
}

async function excluirCategoria(id, nome) {
  const confirmado = confirm(`Excluir a categoria "${nome}"?\nSó é possível se não houver produtos associados.`);

  if (!confirmado) return;

  try {
    const resposta = await fetch(`${urlBase}/category/${id}`, { method: 'DELETE' });

    if (!resposta.ok) {
      const mensagemErro = await resposta.text();
      exibirNotificacao(mensagemErro, 'error');
      return;
    }

    exibirNotificacao('Categoria excluída com sucesso!', 'success');
    carregarCategorias();
    carregarProdutos();
  } catch {
    exibirNotificacao('Erro ao conectar com a API.', 'error');
  }
}

async function criarProduto() {
  const nome        = inputNomeProduto.value.trim();
  const preco       = parseFloat(inputPrecoProduto.value);
  const idCategoria = parseInt(selectCategoria.value, 10);

  const dadosProduto = { name: nome, price: preco, idCategoria: idCategoria };
  console.log('Enviando produto:', dadosProduto);

  if (!nome) {
    exibirNotificacao('Informe o nome do produto.', 'error');
    return;
  }

  if (isNaN(preco) || preco < 0) {
    exibirNotificacao('Informe um preço válido.', 'error');
    return;
  }

  if (!idCategoria) {
    exibirNotificacao('Selecione uma categoria.', 'error');
    return;
  }

  try {
    const resposta = await fetch(`${urlBase}/product`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: nome, price: preco, idCategoria: idCategoria })
    });

    if (!resposta.ok) {
      const mensagemErro = await resposta.text();
      exibirNotificacao(mensagemErro, 'error');
      return;
    }

    inputNomeProduto.value  = '';
    inputPrecoProduto.value = '';
    selectCategoria.value   = '';

    exibirNotificacao('Produto cadastrado com sucesso!', 'success');
    carregarCategorias();
    carregarProdutos();
  } catch {
    exibirNotificacao('Erro ao conectar com a API.', 'error');
  }
}

async function carregarProdutos() {
  try {
    const resposta = await fetch(`${urlBase}/product`);
    const produtos = await resposta.json();
    renderizarTabela(produtos);
  } catch {
    exibirNotificacao('Erro ao carregar produtos.', 'error');
  }
}

function renderizarTabela(produtos) {
  if (produtos.length === 0) {
    corpoTabela.innerHTML = '<tr><td colspan="4" class="celula-vazia">Nenhum produto cadastrado.</td></tr>';
    return;
  }

  corpoTabela.innerHTML = '';

  produtos.forEach(produto => {
    const linha = document.createElement('tr');
    linha.innerHTML = `
      <td><span class="badge-id">${produto.id}</span></td>
      <td>${escaparHtml(produto.name)}</td>
      <td><span class="valor-preco">${formatarMoeda(produto.price)}</span></td>
      <td><span class="etiqueta-categoria">${escaparHtml(produto.categoryName)}</span></td>
    `;
    corpoTabela.appendChild(linha);
  });
}

async function buscarProduto() {
  const id = parseInt(inputIdBusca.value, 10);

  if (!id || id < 1) {
    exibirNotificacao('Informe um ID válido.', 'error');
    return;
  }

  try {
    const resposta = await fetch(`${urlBase}/product/${id}`);

    if (resposta.status === 404) {
      resultadoBusca.className = 'resultado-busca toast-erro';
      resultadoBusca.innerHTML = '<strong>Produto não encontrado para o ID informado.</strong>';
      return;
    }

    const produto = await resposta.json();

    resultadoBusca.className = 'resultado-busca';
    resultadoBusca.innerHTML = `
      <div class="grade-resultado">
        <div class="item-resultado">
          <span class="chave-resultado">ID</span>
          <span class="valor-resultado">#${produto.id}</span>
        </div>
        <div class="item-resultado">
          <span class="chave-resultado">Produto</span>
          <span class="valor-resultado">${escaparHtml(produto.name)}</span>
        </div>
        <div class="item-resultado">
          <span class="chave-resultado">Preço</span>
          <span class="valor-resultado">${formatarMoeda(produto.price)}</span>
        </div>
        <div class="item-resultado">
          <span class="chave-resultado">Categoria</span>
          <span class="valor-resultado">${escaparHtml(produto.categoryName)}</span>
        </div>
      </div>
    `;
  } catch {
    exibirNotificacao('Erro ao conectar com a API.', 'error');
    resultadoBusca.className = 'resultado-busca resultado-busca-oculto';
  }
}

botaoCriarCategoria.addEventListener('click', criarCategoria);
botaoCriarProduto.addEventListener('click', criarProduto);
botaoBuscar.addEventListener('click', buscarProduto);
botaoAtualizarCats.addEventListener('click', carregarCategorias);
botaoAtualizarProds.addEventListener('click', carregarProdutos);

inputNomeCategoria.addEventListener('keydown', e => { if (e.key === 'Enter') criarCategoria(); });
inputIdBusca.addEventListener('keydown', e => { if (e.key === 'Enter') buscarProduto(); });

carregarCategorias();
carregarProdutos();
