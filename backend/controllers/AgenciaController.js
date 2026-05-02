const AgenciaModel = require('../models/AgenciaModel');

// 🔴 CRIAR AGÊNCIA (POST)
// Apenas admin pode criar
function criarAgencia(req, res) {
  // Verificar se é admin
  if (req.usuario.tipo_usuario !== 'admin') {
    return res.status(403).json({
      erro: true,
      mensagem: 'Apenas administradores podem criar agências'
    });
  }

  const { nome, tipo, localizacao, telefone } = req.body;

  // Validar tipo
  if (!['matriz', 'filial'].includes(tipo)) {
    return res.status(400).json({
      erro: true,
      mensagem: 'Tipo deve ser "matriz" ou "filial"'
    });
  }

  AgenciaModel.criarAgencia(req.body, (erro, agencia) => {
    if (erro) {
      return res.status(400).json({
        erro: true,
        mensagem: 'Erro ao criar agência: ' + erro.message
      });
    }

    res.status(201).json({
      erro: false,
      mensagem: 'Agência criada com sucesso',
      agencia: agencia
    });
  });
}

// 🔴 LISTAR TODAS AS AGÊNCIAS (GET)
function listarAgencias(req, res) {
  AgenciaModel.listarAgencias((erro, agencias) => {
    if (erro) {
      return res.status(500).json({
        erro: true,
        mensagem: 'Erro ao listar agências'
      });
    }

    res.json({
      erro: false,
      total: agencias.length,
      agencias: agencias
    });
  });
}

// 🔴 OBTER AGÊNCIA POR ID (GET)
function obterAgenciaPorId(req, res) {
  const agenciaId = req.params.id;

  AgenciaModel.obterAgenciaPorId(agenciaId, (erro, agencia) => {
    if (erro) {
      return res.status(404).json({
        erro: true,
        mensagem: 'Agência não encontrada'
      });
    }

    res.json({
      erro: false,
      agencia: agencia
    });
  });
}

// 🔴 OBTER AGÊNCIA MATRIZ (GET)
function obterAgenciaMatriz(req, res) {
  AgenciaModel.obterAgenciaMatriz((erro, matriz) => {
    if (erro) {
      return res.status(404).json({
        erro: true,
        mensagem: 'Agência matriz não encontrada'
      });
    }

    res.json({
      erro: false,
      agencia: matriz
    });
  });
}

// 🔴 ATUALIZAR AGÊNCIA (PUT)
// Apenas admin pode atualizar
function atualizarAgencia(req, res) {
  // Verificar se é admin
  if (req.usuario.tipo_usuario !== 'admin') {
    return res.status(403).json({
      erro: true,
      mensagem: 'Apenas administradores podem atualizar agências'
    });
  }

  const agenciaId = req.params.id;
  const dados = req.body;

  AgenciaModel.atualizarAgencia(agenciaId, dados, (erro, agencia) => {
    if (erro) {
      return res.status(400).json({
        erro: true,
        mensagem: 'Erro ao atualizar agência: ' + erro.message
      });
    }

    res.json({
      erro: false,
      mensagem: 'Agência atualizada com sucesso',
      agencia: agencia
    });
  });
}

// 🔴 DELETAR AGÊNCIA (DELETE)
// Apenas admin pode deletar
function deletarAgencia(req, res) {
  // Verificar se é admin
  if (req.usuario.tipo_usuario !== 'admin') {
    return res.status(403).json({
      erro: true,
      mensagem: 'Apenas administradores podem deletar agências'
    });
  }

  const agenciaId = req.params.id;

  // Verificar se tem ativos antes de deletar
  AgenciaModel.obterAgenciaPorId(agenciaId, (erro, agencia) => {
    if (erro) {
      return res.status(404).json({
        erro: true,
        mensagem: 'Agência não encontrada'
      });
    }

    if (agencia.total_ativos > 0) {
      return res.status(400).json({
        erro: true,
        mensagem: `Não é possível deletar agência com ${agencia.total_ativos} ativo(s)`
      });
    }

    AgenciaModel.deletarAgencia(agenciaId, (erro, resultado) => {
      if (erro) {
        return res.status(400).json({
          erro: true,
          mensagem: 'Erro ao deletar agência: ' + erro.message
        });
      }

      res.json({
        erro: false,
        mensagem: 'Agência deletada com sucesso'
      });
    });
  });
}

// Exportar as funções
module.exports = {
  criarAgencia,
  listarAgencias,
  obterAgenciaPorId,
  obterAgenciaMatriz,
  atualizarAgencia,
  deletarAgencia
};