const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const { getDb } = require('./database/db');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/', (req, res) => {
  res.send('Olá, Mundo! API do Sistema de Controle de Estoque rodando.');
});

app.use('/api', routes);

getDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}/`);
    });
  })
  .catch((err) => {
    console.error('Erro ao inicializar o banco de dados:', err);
    process.exit(1);
  });
