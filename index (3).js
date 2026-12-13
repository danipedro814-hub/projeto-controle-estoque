const express = require('express');
const router = express.Router();

const fornecedorController = require('../controllers/fornecedorController');
const produtoController = require('../controllers/produtoController');
const associacaoController = require('../controllers/associacaoController');

// Rotas de Fornecedores
router.get('/fornecedores', fornecedorController.listar);
router.get('/fornecedores/:id', fornecedorController.buscarPorId);
router.post('/fornecedores', fornecedorController.criar);
router.put('/fornecedores/:id', fornecedorController.atualizar);
router.delete('/fornecedores/:id', fornecedorController.deletar);

// Rotas de Produtos
router.get('/produtos', produtoController.listar);
router.get('/produtos/:id', produtoController.buscarPorId);
router.post('/produtos', produtoController.criar);
router.put('/produtos/:id', produtoController.atualizar);
router.delete('/produtos/:id', produtoController.deletar);

// Rotas de Associação Produto / Fornecedor
router.post('/associacoes', associacaoController.associar);
router.delete(
  '/associacoes/:produto_id/:fornecedor_id',
  associacaoController.desassociar
);
router.get(
  '/produtos/:id/fornecedores',
  associacaoController.listarFornecedoresPorProduto
);
router.get(
  '/fornecedores/:id/produtos',
  associacaoController.listarProdutosPorFornecedor
);

module.exports = router;
