const { getDb } = require('../database/db');

exports.associar = async (req, res) => {
  try {
    const { produto_id, fornecedor_id } = req.body;
    if (!produto_id || !fornecedor_id) {
      return res.status(400).json({
        error: 'Informe produto_id e fornecedor_id para realizar a associação.',
      });
    }

    const db = await getDb();

    const produto = await db.get('SELECT id FROM produtos WHERE id = ?', [
      produto_id,
    ]);
    if (!produto) {
      return res.status(404).json({ error: 'Produto não encontrado.' });
    }

    const fornecedor = await db.get(
      'SELECT id FROM fornecedores WHERE id = ?',
      [fornecedor_id]
    );
    if (!fornecedor) {
      return res.status(404).json({ error: 'Fornecedor não encontrado.' });
    }

    const existente = await db.get(
      'SELECT id FROM produto_fornecedor WHERE produto_id = ? AND fornecedor_id = ?',
      [produto_id, fornecedor_id]
    );
    if (existente) {
      return res.status(409).json({
        error: 'Fornecedor já está associado a este produto!',
      });
    }

    await db.run(
      'INSERT INTO produto_fornecedor (produto_id, fornecedor_id) VALUES (?, ?)',
      [produto_id, fornecedor_id]
    );

    return res.status(201).json({
      message: 'Fornecedor associado com sucesso ao produto!',
    });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao associar fornecedor.' });
  }
};

exports.desassociar = async (req, res) => {
  try {
    const { produto_id, fornecedor_id } = req.params;
    const db = await getDb();

    const result = await db.run(
      'DELETE FROM produto_fornecedor WHERE produto_id = ? AND fornecedor_id = ?',
      [produto_id, fornecedor_id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Associação não encontrada.' });
    }

    return res.json({
      message: 'Fornecedor desassociado com sucesso!',
    });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao desassociar fornecedor.' });
  }
};

exports.listarFornecedoresPorProduto = async (req, res) => {
  try {
    const db = await getDb();
    const fornecedores = await db.all(
      `SELECT f.*
       FROM fornecedores f
       INNER JOIN produto_fornecedor pf ON pf.fornecedor_id = f.id
       WHERE pf.produto_id = ?
       ORDER BY f.nome_empresa ASC`,
      [req.params.id]
    );
    return res.json(fornecedores);
  } catch (err) {
    return res
      .status(500)
      .json({ error: 'Erro ao consultar fornecedores do produto.' });
  }
};

exports.listarProdutosPorFornecedor = async (req, res) => {
  try {
    const db = await getDb();
    const produtos = await db.all(
      `SELECT p.*
       FROM produtos p
       INNER JOIN produto_fornecedor pf ON pf.produto_id = p.id
       WHERE pf.fornecedor_id = ?
       ORDER BY p.nome ASC`,
      [req.params.id]
    );
    return res.json(produtos);
  } catch (err) {
    return res
      .status(500)
      .json({ error: 'Erro ao consultar produtos do fornecedor.' });
  }
};
