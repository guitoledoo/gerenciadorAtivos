const AtivoModel = require('../models/AtivoModel');

// 🔴 CRIAR ATIVO (POST)
// Apenas admin pode criar
function criarAtivo(req, res) {
  // Verificar se é admin
  if (req.usuario.tipo_usuario !== 'admin') {
    return res.status(403).json({
      erro: true,
      mensagem: 'Apenas administradores podem criar ativos'
    });
  }

  const dados = req.body;

  AtivoModel.criarAtivo(dados, (erro, ativo) => {
    if (erro) {
      return res.status(400).json({
        erro: true,
        mensagem: 'Erro ao criar ativo: ' + erro.message
      });
    }

    res.status(201).json({
      erro: false,
      mensagem: 'Ativo criado com sucesso',
      ativo: ativo
    });
  });
}

// 🔴 LISTAR TODOS OS ATIVOS (GET)
// Pode filtrar por agência
function listarAtivos(req, res) {
  const agenciaId = req.query.agencia_id || null;

  AtivoModel.listarAtivos(agenciaId, (erro, ativos) => {
    if (erro) {
      return res.status(500).json({
        erro: true,
        mensagem: 'Erro ao listar ativos'
      });
    }

    res.json({
      erro: false,
      total: ativos.length,
      ativos: ativos
    });
  });
}

// 🔴 OBTER ATIVO POR ID (GET)
function obterAtivoPorId(req, res) {
  const ativoId = req.params.id;

  AtivoModel.obterAtivoPorId(ativoId, (erro, ativo) => {
    if (erro) {
      return res.status(404).json({
        erro: true,
        mensagem: 'Ativo não encontrado'
      });
    }

    res.json({
      erro: false,
      ativo: ativo
    });
  });
}

// 🔴 LISTAR ATIVOS POR AGÊNCIA (GET)
function listarAtivosPorAgencia(req, res) {
  const agenciaId = req.params.agencia_id;

  AtivoModel.listarAtivosPorAgencia(agenciaId, (erro, ativos) => {
    if (erro) {
      return res.status(500).json({
        erro: true,
        mensagem: 'Erro ao listar ativos da agência'
      });
    }

    res.json({
      erro: false,
      total: ativos.length,
      agencia_id: agenciaId,
      ativos: ativos
    });
  });
}

// 🔴 ATUALIZAR ATIVO (PUT)
// Admin ou responsável pode atualizar
function atualizarAtivo(req, res) {
  const ativoId = req.params.id;
  const dados = req.body;

  // Verificar se é admin ou responsável
  if (req.usuario.tipo_usuario !== 'admin' && req.usuario.id !== dados.usuario_responsavel) {
    return res.status(403).json({
      erro: true,
      mensagem: 'Você não tem permissão para atualizar este ativo'
    });
  }

  AtivoModel.atualizarAtivo(ativoId, dados, (erro, ativo) => {
    if (erro) {
      return res.status(400).json({
        erro: true,
        mensagem: 'Erro ao atualizar ativo: ' + erro.message
      });
    }

    res.json({
      erro: false,
      mensagem: 'Ativo atualizado com sucesso',
      ativo: ativo
    });
  });
}

// 🔴 DELETAR ATIVO (DELETE)
// Apenas admin pode deletar
function deletarAtivo(req, res) {
  // Verificar se é admin
  if (req.usuario.tipo_usuario !== 'admin') {
    return res.status(403).json({
      erro: true,
      mensagem: 'Apenas administradores podem deletar ativos'
    });
  }

  const ativoId = req.params.id;

  AtivoModel.deletarAtivo(ativoId, (erro, resultado) => {
    if (erro) {
      return res.status(404).json({
        erro: true,
        mensagem: 'Ativo não encontrado'
      });
    }

    res.json({
      erro: false,
      mensagem: 'Ativo deletado com sucesso'
    });
  });
}

// 🔴 OBTER HISTÓRICO DE STATUS (GET)
function obterHistoricoStatus(req, res) {
  const ativoId = req.params.id;

  AtivoModel.obterHistoricoStatus(ativoId, (erro, historico) => {
    if (erro) {
      return res.status(500).json({
        erro: true,
        mensagem: 'Erro ao obter histórico'
      });
    }

    res.json({
      erro: false,
      ativo_id: ativoId,
      total: historico.length,
      historico: historico
    });
  });
}

// Exportar as funções
module.exports = {
  criarAtivo,
  listarAtivos,
  obterAtivoPorId,
  listarAtivosPorAgencia,
  atualizarAtivo,
  deletarAtivo,
  obterHistoricoStatus,
  obterQRCode
};

const qrcode = require('qrcode');

// 🔴 OBTER QR CODE DO ATIVO (GET)
function obterQRCode(req, res) {
  const ativoId = req.params.id;

  // URL que aponta para a ficha do ativo
  const urlFicha = `${process.env.API_URL || 'http://localhost:5000'}/ficha/${ativoId}`;

  // Gerar QR code
  qrcode.toDataURL(urlFicha, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    quality: 0.95,
    margin: 1,
    width: 300
  }, (erro, qrCodeUrl) => {
    if (erro) {
      return res.status(500).json({
        erro: true,
        mensagem: 'Erro ao gerar QR code'
      });
    }

    res.json({
      erro: false,
      ativo_id: ativoId,
      qrcode: qrCodeUrl,
      url: urlFicha
    });
  });
}