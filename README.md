# Sistema de Controle de Estoque

FACULDADE GRAN (https://faculdade.grancursosonline.com.br/)
Projeto Disciplina Projeto Integrador

## Estrutura do Projeto

- `backend/` — API REST em Node.js, Express e SQLite (CRUD de Produtos, CRUD de Fornecedores e Associação Produto/Fornecedor).
- `frontend/` — Aplicação React.js com as telas de Produtos, Fornecedores e Associação Produto/Fornecedor.

## Como Executar

### 1. Backend (Porta 3001)

```bash
cd backend
npm install
npm start
```

O servidor iniciará em `http://localhost:3001` e criará automaticamente o banco de dados SQLite (`database.sqlite`).

### 2. Frontend (Porta 3000)

Em outro terminal:

```bash
cd frontend
npm install
npm start
```

A aplicação abrirá automaticamente em `http://localhost:3000`.

## Endpoints da API (para testes no Insomnia / Postman)

### Fornecedores
- `GET /api/fornecedores` — Lista todos os fornecedores
- `GET /api/fornecedores/:id` — Busca fornecedor por ID
- `POST /api/fornecedores` — Cadastra um novo fornecedor
- `PUT /api/fornecedores/:id` — Atualiza um fornecedor
- `DELETE /api/fornecedores/:id` — Remove um fornecedor

### Produtos
- `GET /api/produtos` — Lista todos os produtos
- `GET /api/produtos/:id` — Busca produto por ID
- `POST /api/produtos` — Cadastra um novo produto
- `PUT /api/produtos/:id` — Atualiza um produto
- `DELETE /api/produtos/:id` — Remove um produto

### Associação Produto / Fornecedor (Muitos para Muitos)
- `POST /api/associacoes` — Associa um fornecedor a um produto (`{ "produto_id": 1, "fornecedor_id": 1 }`)
- `DELETE /api/associacoes/:produto_id/:fornecedor_id` — Desassocia um fornecedor de um produto
- `GET /api/produtos/:id/fornecedores` — Lista os fornecedores associados a um produto
- `GET /api/fornecedores/:id/produtos` — Lista os produtos associados a um fornecedor
