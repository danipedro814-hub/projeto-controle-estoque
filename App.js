import React, { useState } from 'react';
import './App.css';
import ProdutosPage from './pages/ProdutosPage';
import FornecedoresPage from './pages/FornecedoresPage';
import AssociacaoPage from './pages/AssociacaoPage';

export default function App() {
  const [paginaAtiva, setPaginaAtiva] = useState('produtos');
  const [produtoParaAssociar, setProdutoParaAssociar] = useState(null);
  const [fornecedorParaConsultar, setFornecedorParaConsultar] = useState(null);

  function irParaAssociacaoPorProduto(produtoId) {
    setFornecedorParaConsultar(null);
    setProdutoParaAssociar(produtoId);
    setPaginaAtiva('associacoes');
  }

  function irParaAssociacaoPorFornecedor(fornecedorId) {
    setProdutoParaAssociar(null);
    setFornecedorParaConsultar(fornecedorId);
    setPaginaAtiva('associacoes');
  }

  return (
    <div className="app-container">
      <header className="navbar">
        <div className="navbar-brand">
          <h1>Sistema de Controle de Estoque</h1>
          <span>Gran Faculdade — Projeto Integrador: Full Stack</span>
        </div>

        <nav className="navbar-nav">
          <button
            type="button"
            className={`nav-btn ${paginaAtiva === 'produtos' ? 'active' : ''}`}
            onClick={() => setPaginaAtiva('produtos')}
          >
            Produtos
          </button>
          <button
            type="button"
            className={`nav-btn ${
              paginaAtiva === 'fornecedores' ? 'active' : ''
            }`}
            onClick={() => setPaginaAtiva('fornecedores')}
          >
            Fornecedores
          </button>
          <button
            type="button"
            className={`nav-btn ${
              paginaAtiva === 'associacoes' ? 'active' : ''
            }`}
            onClick={() => {
              setProdutoParaAssociar(null);
              setFornecedorParaConsultar(null);
              setPaginaAtiva('associacoes');
            }}
          >
            Associação Produto/Fornecedor
          </button>
        </nav>
      </header>

      <main className="main-content">
        {paginaAtiva === 'produtos' && (
          <ProdutosPage onAssociarProduto={irParaAssociacaoPorProduto} />
        )}
        {paginaAtiva === 'fornecedores' && (
          <FornecedoresPage onVerProdutos={irParaAssociacaoPorFornecedor} />
        )}
        {paginaAtiva === 'associacoes' && (
          <AssociacaoPage
            produtoInicialId={produtoParaAssociar}
            fornecedorInicialId={fornecedorParaConsultar}
            onVoltar={() => setPaginaAtiva('produtos')}
          />
        )}
      </main>

      <footer className="footer">
        FACULDADE GRAN — Projeto Disciplina Projeto Integrador
      </footer>
    </div>
  );
}
