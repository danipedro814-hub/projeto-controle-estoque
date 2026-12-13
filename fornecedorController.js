const { getDb } = require('../database/db');

function normalizarCnpj(cnpj = '') {
  return String(cnpj).replace(/\D/g, '');
}

function formatarCnpj(cnpj) {
  const digitos = normalizarCnpj(cnpj);
  if (digitos.length !== 14) return cnpj;
  return digitos.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    '$1.$2.$3/$4-$5'
  );
}

function validarFornecedor(dados) {
  const erros = {};
  const nomeEmpresa = (dados.nome_empresa || '').trim();
  const cnpjDigitos = normalizarCnpj(dados.cnpj);
  const endereco = (dados.endereco || '').trim();
  const telefoneDigitos = String(dados.telefone || '').replace(/\D/g, '');
  const email = (dados.email || '').trim();
  const contatoPrincipal = (dados.contato_principal || '').trim();

  if (!nomeEmpresa) {
    erros.nome_empresa = 'O nome da empresa é obrigatório.';
  }
  if (!cnpjDigitos || cnpjDigitos.length !== 14) {
    erros.cnpj = 'Informe um CNPJ válido com 14 dígitos (00.000.000/0000-00).';
  }
  if (!endereco) {
    erros.endereco = 'O endereço é obrigatório.';
  }
  if (!telefoneDigitos || telefoneDigitos.length < 10 || telefoneDigitos.length > 11) {
    erros.telefone = 'Informe um telefone válido com DDD.';
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    erros.email = 'Informe um e-mail válido.';
  }
  if (!contatoPrincipal) {
    erros.contato_principal = 'O contato principal é obrigatório.';
  }

  return erros;
}

exports.listar = async (req, res) => {
  try {
    const db = await getDb();
    const fornecedores = await db.all(
      'SELECT * FROM fornecedores ORDER BY id DESC'
    );
    return res.json(fornecedores);
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao listar fornecedores.' });
  }
};

exports.buscarPorId = async (req, res) => {
  try {
    const db = await getDb();
    const fornecedor = await db.get(
      'SELECT * FROM fornecedores WHERE id = ?',
      [req.params.id]
    );
    if (!fornecedor) {
      return res.status(404).json({ error: 'Fornecedor não encontrado.' });
    }
    return res.json(fornecedor);
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao buscar fornecedor.' });
  }
};

exports.criar = async (req, res) => {
  try {
    const erros = validarFornecedor(req.body);
    if (Object.keys(erros).length > 0) {
      return res.status(400).json({
        error: 'Dados inválidos. Verifique os campos obrigatórios.',
        fields: erros,
      });
    }

    const db = await getDb();
    const cnpjFormatado = formatarCnpj(req.body.cnpj);

    const existente = await db.get(
      'SELECT id FROM fornecedores WHERE cnpj = ?',
      [cnpjFormatado]
    );
    if (existente) {
      return res.status(409).json({
        error: 'Fornecedor com esse CNPJ já está cadastrado!',
      });
    }

    const result = await db.run(
      `INSERT INTO fornecedores (nome_empresa, cnpj, endereco, telefone, email, contato_principal)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        req.body.nome_empresa.trim(),
        cnpjFormatado,
        req.body.endereco.trim(),
        req.body.telefone.trim(),
        req.body.email.trim(),
        req.body.contato_principal.trim(),
      ]
    );

    const fornecedor = await db.get(
      'SELECT * FROM fornecedores WHERE id = ?',
      [result.lastID]
    );

    return res.status(201).json({
      message: 'Fornecedor cadastrado com sucesso!',
      fornecedor,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao cadastrar fornecedor.' });
  }
};

exports.atualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getDb();

    const atual = await db.get('SELECT * FROM fornecedores WHERE id = ?', [id]);
    if (!atual) {
      return res.status(404).json({ error: 'Fornecedor não encontrado.' });
    }

    const erros = validarFornecedor(req.body);
    if (Object.keys(erros).length > 0) {
      return res.status(400).json({
        error: 'Dados inválidos. Verifique os campos obrigatórios.',
        fields: erros,
      });
    }

    const cnpjFormatado = formatarCnpj(req.body.cnpj);
    const duplicado = await db.get(
      'SELECT id FROM fornecedores WHERE cnpj = ? AND id != ?',
      [cnpjFormatado, id]
    );
    if (duplicado) {
      return res.status(409).json({
        error: 'Fornecedor com esse CNPJ já está cadastrado!',
      });
    }

    await db.run(
      `UPDATE fornecedores
       SET nome_empresa = ?, cnpj = ?, endereco = ?, telefone = ?, email = ?, contato_principal = ?
       WHERE id = ?`,
      [
        req.body.nome_empresa.trim(),
        cnpjFormatado,
        req.body.endereco.trim(),
        req.body.telefone.trim(),
        req.body.email.trim(),
        req.body.contato_principal.trim(),
        id,
      ]
    );

    const fornecedor = await db.get(
      'SELECT * FROM fornecedores WHERE id = ?',
      [id]
    );

    return res.json({
      message: 'Fornecedor atualizado com sucesso!',
      fornecedor,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao atualizar fornecedor.' });
  }
};

exports.deletar = async (req, res) => {
  try {
    const db = await getDb();
    const result = await db.run('DELETE FROM fornecedores WHERE id = ?', [
      req.params.id,
    ]);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Fornecedor não encontrado.' });
    }
    return res.json({ message: 'Fornecedor removido com sucesso!' });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao remover fornecedor.' });
  }
};
