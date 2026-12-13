const { getDb } = require('../database/db');

function validarProduto(dados) {
  const erros = {};
  const nome = (dados.nome || '').trim();
  const descricao = (dados.descricao || '').trim();
  const categoria = (dados.categoria || '').trim();
  const codigoBarras = (dados.codigo_barras || '').trim();

  if (!nome) {
    erros.nome = 'O nome do produto é obrigatório.';
  }
  if (!descricao) {
    erros.descricao = 'A descrição do produto é obrigatória.';
  }
  if (!categoria) {
    erros.categoria = 'A categoria é obrigatória.';
  }
  if (codigoBarras && !/^\d+$/.test(codigoBarras)) {
    erros.codigo_barras = 'O código de barras deve conter apenas números.';
  }
  if (
    dados.quantidade_estoque !== undefined &&
    dados.quantidade_estoque !== '' &&
    (isNaN(Number(dados.quantidade_estoque)) || Number(dados.quantidade_estoque) < 0)
  ) {
    erros.quantidade_estoque = 'A quantidade em estoque deve ser um número válido maior ou igual a zero.';
  }
  if (
    dados.preco !== undefined &&
    dados.preco !== '' &&
    (isNaN(Number(dados.preco)) || Number(dados.preco) < 0)
  ) {
    erros.preco = 'O preço deve ser um valor numérico válido maior ou igual a zero.';
  }

  return erros;
}

exports.listar = async (req, res) => {
  try {
    const db = await getDb();
    const produtos = await db.all('SELECT * FROM produtos ORDER BY id DESC');
    return res.json(produtos);
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao listar produtos.' });
  }
};

exports.buscarPorId = async (req, res) => {
  try {
    const db = await getDb();
    const produto = await db.get('SELECT * FROM produtos WHERE id = ?', [
      req.params.id,
    ]);
    if (!produto) {
      return res.status(404).json({ error: 'Produto não encontrado.' });
    }
    return res.json(produto);
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao buscar produto.' });
  }
};

exports.criar = async (req, res) => {
  try {
    const erros = validarProduto(req.body);
    if (Object.keys(erros).length > 0) {
      return res.status(400).json({
        error: 'Dados inválidos. Verifique os campos obrigatórios.',
        fields: erros,
      });
    }

    const db = await getDb();
    const codigoBarras = req.body.codigo_barras
      ? req.body.codigo_barras.trim()
      : null;

    if (codigoBarras) {
      const existente = await db.get(
        'SELECT id FROM produtos WHERE codigo_barras = ?',
        [codigoBarras]
      );
      if (existente) {
        return res.status(409).json({
          error: 'Produto com este código de barras já está cadastrado!',
        });
      }
    }

    const quantidade =
      req.body.quantidade_estoque !== undefined && req.body.quantidade_estoque !== ''
        ? parseInt(req.body.quantidade_estoque, 10)
        : 0;
    const preco =
      req.body.preco !== undefined && req.body.preco !== ''
        ? parseFloat(req.body.preco)
        : 0;

    const result = await db.run(
      `INSERT INTO produtos (nome, codigo_barras, descricao, quantidade_estoque, preco, categoria, data_validade, imagem)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.body.nome.trim(),
        codigoBarras || null,
        req.body.descricao.trim(),
        quantidade,
        preco,
        req.body.categoria.trim(),
        req.body.data_validade ? req.body.data_validade.trim() : null,
        req.body.imagem || null,
      ]
    );

    const produto = await db.get('SELECT * FROM produtos WHERE id = ?', [
      result.lastID,
    ]);

    return res.status(201).json({
      message: 'Produto cadastrado com sucesso!',
      produto,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao cadastrar produto.' });
  }
};

exports.atualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getDb();

    const atual = await db.get('SELECT * FROM produtos WHERE id = ?', [id]);
    if (!atual) {
      return res.status(404).json({ error: 'Produto não encontrado.' });
    }

    const erros = validarProduto(req.body);
    if (Object.keys(erros).length > 0) {
      return res.status(400).json({
        error: 'Dados inválidos. Verifique os campos obrigatórios.',
        fields: erros,
      });
    }

    const codigoBarras = req.body.codigo_barras
      ? req.body.codigo_barras.trim()
      : null;

    if (codigoBarras) {
      const duplicado = await db.get(
        'SELECT id FROM produtos WHERE codigo_barras = ? AND id != ?',
        [codigoBarras, id]
      );
      if (duplicado) {
        return res.status(409).json({
          error: 'Produto com este código de barras já está cadastrado!',
        });
      }
    }

    const quantidade =
      req.body.quantidade_estoque !== undefined && req.body.quantidade_estoque !== ''
        ? parseInt(req.body.quantidade_estoque, 10)
        : 0;
    const preco =
      req.body.preco !== undefined && req.body.preco !== ''
        ? parseFloat(req.body.preco)
        : 0;

    await db.run(
      `UPDATE produtos
       SET nome = ?, codigo_barras = ?, descricao = ?, quantidade_estoque = ?, preco = ?, categoria = ?, data_validade = ?, imagem = ?
       WHERE id = ?`,
      [
        req.body.nome.trim(),
        codigoBarras || null,
        req.body.descricao.trim(),
        quantidade,
        preco,
        req.body.categoria.trim(),
        req.body.data_validade ? req.body.data_validade.trim() : null,
        req.body.imagem !== undefined ? req.body.imagem : atual.imagem,
        id,
      ]
    );

    const produto = await db.get('SELECT * FROM produtos WHERE id = ?', [id]);

    return res.json({
      message: 'Produto atualizado com sucesso!',
      produto,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao atualizar produto.' });
  }
};

exports.deletar = async (req, res) => {
  try {
    const db = await getDb();
    const result = await db.run('DELETE FROM produtos WHERE id = ?', [
      req.params.id,
    ]);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Produto não encontrado.' });
    }
    return res.json({ message: 'Produto removido com sucesso!' });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao remover produto.' });
  }
};
