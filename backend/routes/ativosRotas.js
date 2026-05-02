const express = require('express');
const router = express.Router();
const AtivoController = require('../controllers/AtivoController');
const verificarAutenticacao = require('../middleware/autenticacao');

// 🔴 POST /api/ativos
// Criar novo ativo (precisa de autenticação e ser admin)
router.post('/', verificarAutenticacao, AtivoController.criarAtivo);

// 🔴 GET /api/ativos
// Listar todos os ativos (ou filtrar por agência)
router.get('/', AtivoController.listarAtivos);

// 🔴 GET /api/ativos/:id
// Obter ativo específico
router.get('/:id', AtivoController.obterAtivoPorId);

// 🔴 GET /api/ativos/agencia/:agencia_id
// Listar ativos de uma agência específica
// IMPORTANTE: Esta rota deve estar ANTES da rota /:id
router.get('/agencia/:agencia_id', AtivoController.listarAtivosPorAgencia);

// 🔴 PUT /api/ativos/:id
// Atualizar ativo (precisa de autenticação)
router.put('/:id', verificarAutenticacao, AtivoController.atualizarAtivo);

// 🔴 DELETE /api/ativos/:id
// Deletar ativo (precisa de autenticação e ser admin)
router.delete('/:id', verificarAutenticacao, AtivoController.deletarAtivo);

// 🔴 GET /api/ativos/:id/historico
// Obter histórico de mudanças de status
router.get('/:id/historico', AtivoController.obterHistoricoStatus);

// 🔴 GET /api/ativos/:id/qrcode
// Gerar QR code para um ativo
router.get('/:id/qrcode', AtivoController.obterQRCode);

module.exports = router;