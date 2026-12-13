const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Erro na requisição.');
    error.status = response.status;
    error.fields = data.fields || {};
    throw error;
  }

  return data;
}

export const api = {
  // Fornecedores
  listarFornecedores: () => request('/fornecedores'),
  criarFornecedor: (dados) =>
    request('/fornecedores', { method: 'POST', body: JSON.stringify(dados) }),
  atualizarFornecedor: (id, dados) =>
    request(`/fornecedores/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dados),
    }),
  deletarFornecedor: (id) =>
    request(`/fornecedores/${id}`, { method: 'DELETE' }),

  // Produtos
  listarProdutos: () => request('/produtos'),
  criarProduto: (dados) =>
    request('/produtos', { method: 'POST', body: JSON.stringify(dados) }),
  atualizarProduto: (id, dados) =>
    request(`/produtos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dados),
    }),
  deletarProduto: (id) =>
    request(`/produtos/${id}`, { method: 'DELETE' }),

  // Associações Produto / Fornecedor
  associarFornecedor: (produto_id, fornecedor_id) =>
    request('/associacoes', {
      method: 'POST',
      body: JSON.stringify({ produto_id, fornecedor_id }),
    }),
  desassociarFornecedor: (produto_id, fornecedor_id) =>
    request(`/associacoes/${produto_id}/${fornecedor_id}`, {
      method: 'DELETE',
    }),
  listarFornecedoresDoProduto: (produtoId) =>
    request(`/produtos/${produtoId}/fornecedores`),
  listarProdutosDoFornecedor: (fornecedorId) =>
    request(`/fornecedores/${fornecedorId}/produtos`),
};
