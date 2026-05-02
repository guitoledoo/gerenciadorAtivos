const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const db = require('./config/database');
const autenticacaoRotas = require('./routes/autenticacaoRotas');
const ativosRotas = require('./routes/ativosRotas');

// 🔴 ADICIONE ESTA LINHA:
const agenciasRotas = require('./routes/agenciasRotas');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, '../frontend')));

// Registrar rotas
app.use('/api/autenticacao', autenticacaoRotas);
app.use('/api/ativos', ativosRotas);

// 🔴 ADICIONE ESTA LINHA:
app.use('/api/agencias', agenciasRotas);

// Rota para a página inicial
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Rota de teste
app.get('/api/teste', (req, res) => {
  res.json({ mensagem: 'Servidor funcionando!' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🟠 Servidor rodando em http://localhost:${PORT}`);
});