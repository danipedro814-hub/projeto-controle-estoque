import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function AssociacaoPage({
  produtoInicialId,
  fornecedorInicialId,
  onVoltar,
}) {
  const [modoConsulta, setModoConsulta] = useState(
    fornecedorInicialId ? 'porFornecedor' : 'porProduto'
  );
  const [produtos, setProdutos] = useState([]);
  const [fornecedores, setFornecedores] = useState([]);

  const [produtoSelecionadoId, setProdutoSelecionadoId] = useState(
    produtoInicialId ? String(produtoInicialId) : ''
  );
  const [fornecedorParaAssociarId, setFornecedorParaAssociarId] = useState('');
  const [fornecedoresAssociados, setFornecedoresAssociados] = useState([]);

  const [fornecedorConsultaId, setFornecedorConsultaId] = useState(
    fornecedorInicialId ? String(fornecedorInicialId) : ''
  );
  const [produtosDoFornecedor, setProdutosDoFornecedor] = useState([]);

  const [mensagem, setMensagem] = useState(null);

  useEffect(() => {
    async function carregarBase() {
      try {
        const [listaProdutos, listaFornecedores] = await Promise.all([
          api.listarProdutos(),
          api.listarFornecedores(),
        ]);
        setProdutos(listaProdutos);
        setFornecedores(listaFornecedores);

        if (!produtoInicialId && listaProdutos.length > 0) {
          setProdutoSelecionadoId(String(listaProdutos[0].id));
        }
        if (!fornecedorInicialId && listaFornecedores.length > 0) {
          setFornecedorConsultaId(String(listaFornecedores[0].id));
        }
      } catch (err) {
        setMensagem({ tipo: 'error', texto: err.message });
      }
    }
    carregarBase();
  }, [produtoInicialId, fornecedorInicialId]);

  useEffect(() => {
    if (produtoInicialId) {
      setProdutoSelecionadoId(String(produtoInicialId));
      setModoConsulta('porProduto');
    }
  }, [produtoInicialId]);

  useEffect(() => {
    if (fornecedorInicialId) {
      setFornecedorConsultaId(String(fornecedorInicialId));
      setModoConsulta('porFornecedor');
    }
  }, [fornecedorInicialId]);

  async function carregarFornecedoresDoProduto(id) {
    if (!id) {
      setFornecedoresAssociados([]);
      return;
    }
    try {
      const lista = await api.listarFornecedoresDoProduto(id);
      setFornecedoresAssociados(lista);
    } catch (err) {
      setMensagem({ tipo: 'error', texto: err.message });
    }
  }

  async function carregarProdutosDoFornecedor(id) {
    if (!id) {
      setProdutosDoFornecedor([]);
      return;
    }
    try {
      const lista = await api.listarProdutosDoFornecedor(id);
      setProdutosDoFornecedor(lista);
    } catch (err) {
      setMensagem({ tipo: 'error', texto: err.message });
    }
  }

  useEffect(() => {
    carregarFornecedoresDoProduto(produtoSelecionadoId);
  }, [produtoSelecionadoId]);

  useEffect(() => {
    carregarProdutosDoFornecedor(fornecedorConsultaId);
  }, [fornecedorConsultaId]);

  const produtoAtual = produtos.find(
    (p) => String(p.id) === String(produtoSelecionadoId)
  );

  async function handleAssociar(e) {
    e.preventDefault();
    setMensagem(null);

    if (!produtoSelecionadoId || !fornecedorParaAssociarId) {
      setMensagem({
        tipo: 'error',
        texto: 'Selecione um produto e um fornecedor para associar.',
      });
      return;
    }

    try {
      const res = await api.associarFornecedor(
        Number(produtoSelecionadoId),
        Number(fornecedorParaAssociarId)
      );
      setMensagem({
        tipo: 'success',
        texto: res.message || 'Fornecedor associado com sucesso ao produto!',
      });
      setFornecedorParaAssociarId('');
      await carregarFornecedoresDoProduto(produtoSelecionadoId);
      await carregarProdutosDoFornecedor(fornecedorConsultaId);
    } catch (err) {
      setMensagem({ tipo: 'error', texto: err.message });
    }
  }

  async function handleDesassociar(prodId, fornId) {
    setMensagem(null);
    try {
      const res = await api.desassociarFornecedor(prodId, fornId);
      setMensagem({
        tipo: 'success',
        texto: res.message || 'Fornecedor desassociado com sucesso!',
      });
      await carregarFornecedoresDoProduto(produtoSelecionadoId);
      await carregarProdutosDoFornecedor(fornecedorConsultaId);
    } catch (err) {
      setMensagem({ tipo: 'error', texto: err.message });
    }
  }

  return (
    <div className="card">
      <div className="page-header">
        <h2>Associação de Fornecedor a Produto</h2>
        {onVoltar && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onVoltar}
          >
            Voltar
          </button>
        )}
      </div>

      <div className="tabs-inline">
        <button
          type="button"
          className={`btn btn-sm ${
            modoConsulta === 'porProduto' ? 'btn-primary' : 'btn-secondary'
          }`}
          onClick={() => {
            setModoConsulta('porProduto');
            setMensagem(null);
          }}
        >
          Gerenciar por Produto
        </button>
        <button
          type="button"
          className={`btn btn-sm ${
            modoConsulta === 'porFornecedor' ? 'btn-primary' : 'btn-secondary'
          }`}
          onClick={() => {
            setModoConsulta('porFornecedor');
            setMensagem(null);
          }}
        >
          Consultar Produtos por Fornecedor
        </button>
      </div>

      {mensagem && (
        <div
          className={`alert ${
            mensagem.tipo === 'success' ? 'alert-success' : 'alert-error'
          }`}
        >
          {mensagem.texto}
        </div>
      )}

      {modoConsulta === 'porProduto' ? (
        <div>
          <div className="form-group" style={{ marginBottom: '1.25rem' }}>
            <label htmlFor="select-produto">Produto Selecionado</label>
            <select
              id="select-produto"
              className="form-control"
              value={produtoSelecionadoId}
              onChange={(e) => {
                setProdutoSelecionadoId(e.target.value);
                setMensagem(null);
              }}
            >
              <option value="">Selecione um produto</option>
              {produtos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}{' '}
                  {p.codigo_barras ? `(Cód: ${p.codigo_barras})` : ''}
                </option>
              ))}
            </select>
          </div>

          {produtoAtual ? (
            <>
              <h3 style={{ marginBottom: '0.75rem', fontSize: '1.05rem', color: '#334155' }}>
                Detalhes do Produto
              </h3>
              <div className="product-detail-box">
                {produtoAtual.imagem && (
                  <img
                    src={produtoAtual.imagem}
                    alt={produtoAtual.nome}
                    className="product-detail-thumb"
                  />
                )}
                <div className="product-detail-fields">
                  <div className="readonly-field">
                    <label>Nome do Produto</label>
                    <p>{produtoAtual.nome}</p>
                  </div>
                  <div className="readonly-field">
                    <label>Código de Barras</label>
                    <p>{produtoAtual.codigo_barras || 'Não informado'}</p>
                  </div>
                  <div className="readonly-field" style={{ gridColumn: '1 / -1' }}>
                    <label>Descrição</label>
                    <p>{produtoAtual.descricao}</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleAssociar} style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '0.75rem', fontSize: '1.05rem', color: '#334155' }}>
                  Associação de Fornecedor
                </h3>
                <div
                  style={{
                    display: 'flex',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                    alignItems: 'flex-end',
                  }}
                >
                  <div className="form-group" style={{ flex: 1, minWidth: '240px' }}>
                    <label htmlFor="select-fornecedor">
                      Seleção de Fornecedor
                    </label>
                    <select
                      id="select-fornecedor"
                      className="form-control"
                      value={fornecedorParaAssociarId}
                      onChange={(e) =>
                        setFornecedorParaAssociarId(e.target.value)
                      }
                    >
                      <option value="">Selecione um fornecedor</option>
                      {fornecedores.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.nome_empresa} — {f.cnpj}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button type="submit" className="btn btn-primary">
                    Associar Fornecedor
                  </button>
                </div>
              </form>

              <h3 style={{ marginBottom: '0.75rem', fontSize: '1.05rem', color: '#334155' }}>
                Fornecedores Associados ({fornecedoresAssociados.length})
              </h3>
              {fornecedoresAssociados.length === 0 ? (
                <div className="empty-state">
                  Nenhum fornecedor associado a este produto.
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Nome do Fornecedor</th>
                        <th>CNPJ</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fornecedoresAssociados.map((f) => (
                        <tr key={f.id}>
                          <td>{f.nome_empresa}</td>
                          <td>{f.cnpj}</td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() =>
                                handleDesassociar(produtoAtual.id, f.id)
                              }
                            >
                              Desassociar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              Cadastre ou selecione um produto para gerenciar seus fornecedores.
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="form-group" style={{ marginBottom: '1.25rem' }}>
            <label htmlFor="consulta-fornecedor">Selecione um Fornecedor</label>
            <select
              id="consulta-fornecedor"
              className="form-control"
              value={fornecedorConsultaId}
              onChange={(e) => {
                setFornecedorConsultaId(e.target.value);
                setMensagem(null);
              }}
            >
              <option value="">Selecione um fornecedor</option>
              {fornecedores.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nome_empresa} — {f.cnpj}
                </option>
              ))}
            </select>
          </div>

          <h3 style={{ marginBottom: '0.75rem', fontSize: '1.05rem', color: '#334155' }}>
            Produtos Fornecidos ({produtosDoFornecedor.length})
          </h3>
          {produtosDoFornecedor.length === 0 ? (
            <div className="empty-state">
              Nenhum produto associado a este fornecedor.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nome do Produto</th>
                    <th>Código de Barras</th>
                    <th>Categoria</th>
                    <th>Estoque</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {produtosDoFornecedor.map((p) => (
                    <tr key={p.id}>
                      <td>{p.nome}</td>
                      <td>{p.codigo_barras || '-'}</td>
                      <td>{p.categoria}</td>
                      <td>{p.quantidade_estoque}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            handleDesassociar(p.id, Number(fornecedorConsultaId))
                          }
                        >
                          Desassociar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
