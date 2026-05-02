const jwt = require('jsonwebtoken');
const UsuarioModel = require('../models/UsuarioModel');

// 🔴 REGISTRAR NOVO USUÁRIO (POST)
function registrar(req, res) {
  const { nome, email, senha, tipo_usuario, agencia_id } = req.body;

  // Validar campos obrigatórios
  if (!nome || !email || !senha || !tipo_usuario) {
    return res.status(400).json({
      erro: true,
      mensagem: 'Nome, email, senha e tipo de usuário são obrigatórios'
    });
  }

  // Verificar se o email já existe
  UsuarioModel.encontrarPorEmail(email, (erro, usuarioExistente) => {
    if (erro) {
      return res.status(500).json({ erro: true, mensagem: 'Erro ao verificar email' });
    }

    if (usuarioExistente) {
      return res.status(400).json({
        erro: true,
        mensagem: 'Este email já está registrado'
      });
    }

    // Criar novo usuário
    UsuarioModel.criarUsuario(
      { nome, email, senha, tipo_usuario, agencia_id },
      (erro, usuario) => {
        if (erro) {
          return res.status(500).json({
            erro: true,
            mensagem: 'Erro ao criar usuário: ' + erro.message
          });
        }

        res.status(201).json({
          erro: false,
          mensagem: 'Usuário registrado com sucesso',
          usuario: usuario
        });
      }
    );
  });
}

// 🔴 LOGIN (POST)
function login(req, res) {
  const { email, senha } = req.body;

  // Validar campos
  if (!email || !senha) {
    return res.status(400).json({
      erro: true,
      mensagem: 'Email e senha são obrigatórios'
    });
  }

  // Verificar se o usuário existe e a senha está correta
  UsuarioModel.verificarSenha(email, senha, (erro, usuario) => {
    if (erro) {
      return res.status(401).json({
        erro: true,
        mensagem: erro.message
      });
    }

    // Criar um token JWT (válido por 7 dias)
    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        tipo_usuario: usuario.tipo_usuario,
        nome: usuario.nome
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      erro: false,
      mensagem: 'Login realizado com sucesso',
      token: token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tipo_usuario: usuario.tipo_usuario,
        agencia_id: usuario.agencia_id
      }
    });
  });
}

// 🔴 OBTER USUÁRIO ATUAL (GET)
function obterUsuarioAtual(req, res) {
  // req.usuario vem do middleware de autenticação
  if (!req.usuario) {
    return res.status(401).json({
      erro: true,
      mensagem: 'Usuário não autenticado'
    });
  }

  res.json({
    erro: false,
    usuario: req.usuario
  });
}

// Exportar as funções
module.exports = {
  registrar,
  login,
  obterUsuarioAtual
};