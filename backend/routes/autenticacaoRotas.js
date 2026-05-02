const express = require('express');
const router = express.Router();
const AutenticacaoController = require('../controllers/AutenticacaoController');
const verificarAutenticacao = require('../middleware/autenticacao');

// 🔴 POST /api/autenticacao/registrar
// Criar novo usuário (qualquer pessoa pode registrar)
router.post('/registrar', AutenticacaoController.registrar);

// 🔴 POST /api/autenticacao/login
// Fazer login (recebe email e senha, retorna token)
router.post('/login', AutenticacaoController.login);

// 🔴 GET /api/autenticacao/usuario
// Obter dados do usuário logado (precisa de token válido)
router.get('/usuario', verificarAutenticacao, AutenticacaoController.obterUsuarioAtual);

module.exports = router;