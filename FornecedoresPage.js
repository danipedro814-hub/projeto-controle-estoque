import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

const estadoInicialForm = {
  nome_empresa: '',
  cnpj: '',
  endereco: '',
  telefone: '',
  email: '',
  contato_principal: '',
};

function mascaraCnpj(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 14);
  return digitos
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

function mascaraTelefone(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);
  if (digitos.length <= 10) {
    return digitos
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }
  return digitos
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
}

export default function FornecedoresPage({ onVerProdutos }) {
  const [fornecedores, setFornecedores] = useState([]);
  const [form, setForm] = useState(estadoInicialForm);
  const [errosCampos, setErrosCampos] = useState({});
  const [mensagem, setMensagem] = useState(null);
  const [editandoId, setEditandoId] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(true);
  const [carregando, setCarregando] = useState(false);

  async function carregarFornecedores() {
    try {
      const lista = await api.listarFornecedores();
      setFornecedores(lista);
    } catch (err) {
      setMensagem({ tipo: 'error', texto: err.message });
    }
  }

  useEffect(() => {
    carregarFornecedores();
  }, []);

  function validarLocal() {
    const erros = {};
    const cnpjDigitos = form.cnpj.replace(/\D/g, '');
    const telDigitos = form.telefone.replace(/\D/g, '');

    if (!form.nome_empresa.trim()) {
      erros.nome_empresa = 'O nome da empresa é obrigatório.';
    }
    if (cnpjDigitos.length !== 14) {
      erros.cnpj = 'Informe um CNPJ válido no formato 00.000.000/0000-00.';
    }
    if (!form.endereco.trim()) {
      erros.endereco = 'O endereço é obrigatório.';
    }
    if (telDigitos.length < 10 || telDigitos.length > 11) {
      erros.telefone = 'Informe um telefone válido com DDD.';
    }
    if (
      !form.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      erros.email = 'Informe um e-mail válido.';
    }
    if (!form.contato_principal.trim()) {
      erros.contato_principal = 'O contato principal é obrigatório.';
    }
    return erros;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    let valorFormatado = value;
    if (name === 'cnpj') valorFormatado = mascaraCnpj(value);
    if (name === 'telefone') valorFormatado = mascaraTelefone(value);

    setForm((prev) => ({ ...prev, [name]: valorFormatado }));
    if (errosCampos[name]) {
      setErrosCampos((prev) => {
        const novo = { ...prev };
        delete novo[name];
        return novo;
      });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem(null);

    const erros = validarLocal();
    if (Object.keys(erros).length > 0) {
      setErrosCampos(erros);
      return;
    }

    setCarregando(true);
    try {
      if (editandoId) {
        const res = await api.atualizarFornecedor(editandoId, form);
        setMensagem({ tipo: 'success', texto: res.message });
      } else {
        const res = await api.criarFornecedor(form);
        setMensagem({
          tipo: 'success',
          texto: res.message || 'Fornecedor cadastrado com sucesso!',
        });
      }
      setForm(estadoInicialForm);
      setErrosCampos({});
      setEditandoId(null);
      await carregarFornecedores();
    } catch (err) {
      if (err.fields && Object.keys(err.fields).length > 0) {
        setErrosCampos(err.fields);
      }
      setMensagem({ tipo: 'error', texto: err.message });
    } finally {
      setCarregando(false);
    }
  }

  function iniciarEdicao(fornecedor) {
    setEditandoId(fornecedor.id);
    setForm({
      nome_empresa: fornecedor.nome_empresa,
      cnpj: fornecedor.cnpj,
      endereco: fornecedor.endereco,
      telefone: fornecedor.telefone,
      email: fornecedor.email,
      contato_principal: fornecedor.contato_principal,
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
    if (!window.confirm('Deseja realmente excluir este fornecedor?')) return;
    try {
      const res = await api.deletarFornecedor(id);
      setMensagem({ tipo: 'success', texto: res.message });
      await carregarFornecedores();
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
            <h2>
              {editandoId ? 'Editar Fornecedor' : 'Cadastro de Fornecedor'}
            </h2>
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
                <label htmlFor="nome_empresa">
                  Nome da Empresa<span className="required-mark">*</span>
                </label>
                <input
                  id="nome_empresa"
                  name="nome_empresa"
                  type="text"
                  className={`form-control ${
                    errosCampos.nome_empresa ? 'is-invalid' : ''
                  }`}
                  placeholder="Insira o nome da empresa"
                  value={form.nome_empresa}
                  onChange={handleChange}
                />
                {errosCampos.nome_empresa && (
                  <span className="field-error">{errosCampos.nome_empresa}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="cnpj">
                  CNPJ<span className="required-mark">*</span>
                </label>
                <input
                  id="cnpj"
                  name="cnpj"
                  type="text"
                  className={`form-control ${
                    errosCampos.cnpj ? 'is-invalid' : ''
                  }`}
                  placeholder="00.000.000/0000-00"
                  value={form.cnpj}
                  onChange={handleChange}
                />
                {errosCampos.cnpj && (
                  <span className="field-error">{errosCampos.cnpj}</span>
                )}
              </div>

              <div className="form-group full-width">
                <label htmlFor="endereco">
                  Endereço<span className="required-mark">*</span>
                </label>
                <textarea
                  id="endereco"
                  name="endereco"
                  rows="2"
                  className={`form-control ${
                    errosCampos.endereco ? 'is-invalid' : ''
                  }`}
                  placeholder="Insira o endereço completo da empresa"
                  value={form.endereco}
                  onChange={handleChange}
                />
                {errosCampos.endereco && (
                  <span className="field-error">{errosCampos.endereco}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="telefone">
                  Telefone<span className="required-mark">*</span>
                </label>
                <input
                  id="telefone"
                  name="telefone"
                  type="text"
                  className={`form-control ${
                    errosCampos.telefone ? 'is-invalid' : ''
                  }`}
                  placeholder="(00) 0000-0000"
                  value={form.telefone}
                  onChange={handleChange}
                />
                {errosCampos.telefone && (
                  <span className="field-error">{errosCampos.telefone}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  E-mail<span className="required-mark">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={`form-control ${
                    errosCampos.email ? 'is-invalid' : ''
                  }`}
                  placeholder="exemplo@fornecedor.com"
                  value={form.email}
                  onChange={handleChange}
                />
                {errosCampos.email && (
                  <span className="field-error">{errosCampos.email}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="contato_principal">
                  Contato Principal<span className="required-mark">*</span>
                </label>
                <input
                  id="contato_principal"
                  name="contato_principal"
                  type="text"
                  className={`form-control ${
                    errosCampos.contato_principal ? 'is-invalid' : ''
                  }`}
                  placeholder="Nome do contato principal"
                  value={form.contato_principal}
                  onChange={handleChange}
                />
                {errosCampos.contato_principal && (
                  <span className="field-error">
                    {errosCampos.contato_principal}
                  </span>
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
            <h2>Fornecedores</h2>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setMostrarFormulario(true)}
            >
              + Novo Fornecedor
            </button>
          </div>
        </div>
      )}

      <div className="card">
        <div className="page-header">
          <h2>Fornecedores Cadastrados ({fornecedores.length})</h2>
        </div>

        {fornecedores.length === 0 ? (
          <div className="empty-state">
            Nenhum fornecedor cadastrado até o momento.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Empresa</th>
                  <th>CNPJ</th>
                  <th>Telefone</th>
                  <th>E-mail</th>
                  <th>Contato Principal</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {fornecedores.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <strong>{f.nome_empresa}</strong>
                      <br />
                      <small style={{ color: '#64748b' }}>{f.endereco}</small>
                    </td>
                    <td>{f.cnpj}</td>
                    <td>{f.telefone}</td>
                    <td>{f.email}</td>
                    <td>{f.contato_principal}</td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => onVerProdutos(f.id)}
                        >
                          Ver Produtos
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => iniciarEdicao(f)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeletar(f.id)}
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
