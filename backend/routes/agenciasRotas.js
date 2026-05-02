const express = require('express');
const router = express.Router();
const AgenciaController = require('../controllers/AgenciaController');
const verificarAutenticacao = require('../middleware/autenticacao');

// 🔴 POST /api/agencias
// Criar nova agência (precisa de autenticação e ser admin)
router.post('/', verificarAutenticacao, AgenciaController.criarAgencia);

// 🔴 GET /api/agencias
// Listar todas as agências
router.get('/', AgenciaController.listarAgencias);

// 🔴 GET /api/agencias/matriz
// Obter agência matriz (IMPORTANTE: deve estar ANTES de /:id)
router.get('/matriz', AgenciaController.obterAgenciaMatriz);

// 🔴 GET /api/agencias/:id
// Obter agência específica
router.get('/:id', AgenciaController.obterAgenciaPorId);

// 🔴 PUT /api/agencias/:id
// Atualizar agência (precisa de autenticação e ser admin)
router.put('/:id', verificarAutenticacao, AgenciaController.atualizarAgencia);

// 🔴 DELETE /api/agencias/:id
// Deletar agência (precisa de autenticação e ser admin)
router.delete('/:id', verificarAutenticacao, AgenciaController.deletarAgencia);

module.exports = router;