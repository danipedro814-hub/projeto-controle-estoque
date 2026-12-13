import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

const CATEGORIAS_PADRAO = [
  'Eletrônicos',
  'Alimentos',
  'Vestuário',
  'Móveis',
  'Limpeza',
  'Outro',
];

const estadoInicialForm = {
  nome: '',
  codigo_barras: '',
  descricao: '',
  quantidade_estoque: '',
  preco: '',
  categoria: '',
  categoriaOutro: '',
  data_validade: '',
  imagem: '',
};

export default function ProdutosPage({ onAssociarProduto }) {
  const [produtos, setProdutos] = useState([]);
  const [form, setForm] = useState(estadoInicialForm);
  const [errosCampos, setErrosCampos] = useState({});
  const [mensagem, setMensagem] = useState(null);
  const [editandoId, setEditandoId] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(true);
  const [carregando, setCarregando] = useState(false);

  async function carregarProdutos() {
    try {
      const lista = await api.listarProdutos();
      setProdutos(lista);
    } catch (err) {
      setMensagem({ tipo: 'error', texto: err.message });
    }
  }

  useEffect(() => {
    carregarProdutos();
  }, []);

  function validarLocal() {
    const erros = {};
    const categoriaFinal =
      form.categoria === 'Outro' ? form.categoriaOutro.trim() : form.categoria;

    if (!form.nome.trim()) {
      erros.nome = 'O nome do produto é obrigatório.';
    }
    if (form.codigo_barras.trim() && !/^\d+$/.test(form.codigo_barras.trim())) {
      erros.codigo_barras = 'O código de barras deve conter apenas números.';
    }
    if (!form.descricao.trim()) {
      erros.descricao = 'A descrição do produto é obrigatória.';
    }
    if (
      form.quantidade_estoque !== '' &&
      (isNaN(Number(form.quantidade_estoque)) ||
        Number(form.quantidade_estoque) < 0)
    ) {
      erros.quantidade_estoque = 'Informe uma quantidade válida.';
    }
    if (
      form.preco !== '' &&
      (isNaN(Number(form.preco)) || Number(form.preco) < 0)
    ) {
      erros.preco = 'Informe um preço válido.';
    }
    if (!categoriaFinal) {
      erros.categoria = 'A categoria é obrigatória.';
    }

    return erros;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errosCampos[name]) {
      setErrosCampos((prev) => {
        const novo = { ...prev };
        delete novo[name];
        return novo;
      });
    }
  }

  function handleImagemChange(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, imagem: reader.result }));
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem(null);

    const erros = validarLocal();
    if (Object.keys(erros).length > 0) {
      setErrosCampos(erros);
      return;
    }

    const categoriaFinal =
      form.categoria === 'Outro' ? form.categoriaOutro.trim() : form.categoria;

    const payload = {
      nome: form.nome.trim(),
      codigo_barras: form.codigo_barras.trim(),
      descricao: form.descricao.trim(),
      quantidade_estoque:
        form.quantidade_estoque === '' ? 0 : Number(form.quantidade_estoque),
      preco: form.preco === '' ? 0 : Number(form.preco),
      categoria: categoriaFinal,
      data_validade: form.data_validade || null,
      imagem: form.imagem || null,
    };

    setCarregando(true);
    try {
      if (editandoId) {
        const res = await api.atualizarProduto(editandoId, payload);
        setMensagem({ tipo: 'success', texto: res.message });
      } else {
        const res = await api.criarProduto(payload);
        setMensagem({
          tipo: 'success',
          texto: res.message || 'Produto cadastrado com sucesso!',
        });
      }
      setForm(estadoInicialForm);
      setErrosCampos({});
      setEditandoId(null);
      await carregarProdutos();
    } catch (err) {
      if (err.fields && Object.keys(err.fields).length > 0) {
        setErrosCampos(err.fields);
      }
      setMensagem({ tipo: 'error', texto: err.message });
    } finally {
      setCarregando(false);
    }
  }

  function iniciarEdicao(produto) {
    const ehPadrao = CATEGORIAS_PADRAO.includes(produto.categoria);
    setEditandoId(produto.id);
    setForm({
      nome: produto.nome || '',
      codigo_barras: produto.codigo_barras || '',
      descricao: produto.descricao || '',
      quantidade_estoque:
        produto.quantidade_estoque !== null
          ? String(produto.quantidade_estoque)
          : '',
      preco: produto.preco !== null ? String(produto.preco) : '',
      categoria: ehPadrao ? produto.categoria : 'Outro',
      categoriaOutro: ehPadrao ? '' : produto.categoria || '',
      data_validade: produto.data_validade || '',
      imagem: produto.imagem || '',
    });
    setErrosCampos({});
    setMensagem(null);
    setMostrarFormulario(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelarFormulario() {
    setEditandoId(null);
    setForm(estadoInicialForm);
    setErrosCampos({});
    setMensagem(null);
    setMostrarFormulario(false);
  }

  async function handleDeletar(id) {
    if (!window.confirm('Deseja realmente excluir este produto?')) return;
    try {
      const res = await api.deletarProduto(id);
      setMensagem({ tipo: 'success', texto: res.message });
      await carregarProdutos();
    } catch (err) {
      setMensagem({ tipo: 'error', texto: err.message });
    }
  }

  return (
    <div>
      {mensagem && (
        <div
          className={`alert ${
            mensagem.tipo === 'success' ? 'alert-success' : 'alert-error'
          }`}
        >
          {mensagem.texto}
        </div>
      )}

      {mostrarFormulario ? (
        <div className="card">
          <div className="page-header">
            <h2>{editandoId ? 'Editar Produto' : 'Cadastro de Produto'}</h2>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={cancelarFormulario}
            >
              Voltar
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="nome">
                  Nome do Produto<span className="required-mark">*</span>
                </label>
                <input
                  id="nome"
                  name="nome"
                  type="text"
                  className={`form-control ${
                    errosCampos.nome ? 'is-invalid' : ''
                  }`}
                  placeholder="Insira o nome do produto"
                  value={form.nome}
                  onChange={handleChange}
                />
                {errosCampos.nome && (
                  <span className="field-error">{errosCampos.nome}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="codigo_barras">Código de Barras</label>
                <input
                  id="codigo_barras"
                  name="codigo_barras"
                  type="text"
                  inputMode="numeric"
                  className={`form-control ${
                    errosCampos.codigo_barras ? 'is-invalid' : ''
                  }`}
                  placeholder="Insira o código de barras"
                  value={form.codigo_barras}
                  onChange={handleChange}
                />
                {errosCampos.codigo_barras && (
                  <span className="field-error">{errosCampos.codigo_barras}</span>
                )}
              </div>

              <div className="form-group full-width">
                <label htmlFor="descricao">
                  Descrição<span className="required-mark">*</span>
                </label>
                <textarea
                  id="descricao"
                  name="descricao"
                  rows="3"
                  className={`form-control ${
                    errosCampos.descricao ? 'is-invalid' : ''
                  }`}
                  placeholder="Descreva brevemente o produto"
                  value={form.descricao}
                  onChange={handleChange}
                />
                {errosCampos.descricao && (
                  <span className="field-error">{errosCampos.descricao}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="quantidade_estoque">
                  Quantidade em Estoque
                </label>
                <input
                  id="quantidade_estoque"
                  name="quantidade_estoque"
                  type="number"
                  min="0"
                  className={`form-control ${
                    errosCampos.quantidade_estoque ? 'is-invalid' : ''
                  }`}
                  placeholder="Quantidade disponível"
                  value={form.quantidade_estoque}
                  onChange={handleChange}
                />
                {errosCampos.quantidade_estoque && (
                  <span className="field-error">
                    {errosCampos.quantidade_estoque}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="preco">Preço (R$)</label>
                <input
                  id="preco"
                  name="preco"
                  type="number"
                  step="0.01"
                  min="0"
                  className={`form-control ${
                    errosCampos.preco ? 'is-invalid' : ''
                  }`}
                  placeholder="0,00"
                  value={form.preco}
                  onChange={handleChange}
                />
                {errosCampos.preco && (
                  <span className="field-error">{errosCampos.preco}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="categoria">
                  Categoria<span className="required-mark">*</span>
                </label>
                <select
                  id="categoria"
                  name="categoria"
                  className={`form-control ${
                    errosCampos.categoria ? 'is-invalid' : ''
                  }`}
                  value={form.categoria}
                  onChange={handleChange}
                >
                  <option value="">Selecione uma categoria</option>
                  {CATEGORIAS_PADRAO.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errosCampos.categoria && (
                  <span className="field-error">{errosCampos.categoria}</span>
                )}
              </div>

              {form.categoria === 'Outro' && (
                <div className="form-group">
                  <label htmlFor="categoriaOutro">
                    Especifique a Categoria
                    <span className="required-mark">*</span>
                  </label>
                  <input
                    id="categoriaOutro"
                    name="categoriaOutro"
                    type="text"
                    className={`form-control ${
                      errosCampos.categoria ? 'is-invalid' : ''
                    }`}
                    placeholder="Digite o nome da categoria"
                    value={form.categoriaOutro}
                    onChange={handleChange}
                  />
                </div>
              )}

              <div className="form-group">
                <label htmlFor="data_validade">
                  Data de Validade (se aplicável)
                </label>
                <input
                  id="data_validade"
                  name="data_validade"
                  type="date"
                  className="form-control"
                  placeholder="Selecione a data de validade"
                  value={form.data_validade}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="imagem">
                  Imagem do Produto (se aplicável)
                </label>
                <input
                  id="imagem"
                  name="imagem"
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={handleImagemChange}
                />
                {form.imagem && (
                  <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <img
                      src={form.imagem}
                      alt="Pré-visualização"
                      className="product-thumb"
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setForm((p) => ({ ...p, imagem: '' }))}
                    >
                      Remover imagem
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="form-actions">
              {editandoId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditandoId(null);
                    setForm(estadoInicialForm);
                    setErrosCampos({});
                  }}
                >
                  Cancelar Edição
                </button>
              )}
              <button
                type="submit"
                className="btn btn-primary"
                disabled={carregando}
              >
                {carregando
                  ? 'Salvando...'
                  : editandoId
                  ? 'Salvar Alterações'
                  : 'Cadastrar'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="card">
          <div className="page-header">
            <h2>Produtos</h2>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setMostrarFormulario(true)}
            >
              + Novo Produto
            </button>
          </div>
        </div>
      )}

      <div className="card">
        <div className="page-header">
          <h2>Produtos em Estoque ({produtos.length})</h2>
        </div>

        {produtos.length === 0 ? (
          <div className="empty-state">
            Nenhum produto cadastrado até o momento.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Imagem</th>
                  <th>Produto</th>
                  <th>Cód. Barras</th>
                  <th>Categoria</th>
                  <th>Qtd.</th>
                  <th>Preço</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {produtos.map((p) => (
                  <tr key={p.id}>
                    <td>
                      {p.imagem ? (
                        <img
                          src={p.imagem}
                          alt={p.nome}
                          className="product-thumb"
                        />
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>
                          Sem foto
                        </span>
                      )}
                    </td>
                    <td>
                      <strong>{p.nome}</strong>
                      <br />
                      <small style={{ color: '#64748b' }}>{p.descricao}</small>
                    </td>
                    <td>{p.codigo_barras || '-'}</td>
                    <td>{p.categoria}</td>
                    <td>{p.quantidade_estoque}</td>
                    <td>
                      {Number(p.preco || 0).toLocaleString('pt-BR', {
                        style: 'currency',
                        currency: 'BRL',
                      })}
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => onAssociarProduto(p.id)}
                        >
                          Fornecedores
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => iniciarEdicao(p)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeletar(p.id)}
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
