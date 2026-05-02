const db = require('../config/database');
const bcrypt = require('bcryptjs');

// 🔴 CRIAR NOVO USUÁRIO
function criarUsuario(dados, callback) {
  const { nome, email, senha, tipo_usuario, agencia_id } = dados;

  // Validar se todos os campos foram preenchidos
  if (!nome || !email || !senha || !tipo_usuario) {
    return callback(new Error('Todos os campos são obrigatórios'));
  }

  // Criptografar a senha (bcryptjs)
  bcrypt.hash(senha, 10, (erro, senhaHash) => {
    if (erro) return callback(erro);

    // Inserir no banco de dados
    const sql = `
      INSERT INTO usuarios (nome, email, senha_hash, tipo_usuario, agencia_id)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.run(sql, [nome, email, senhaHash, tipo_usuario, agencia_id], function(erro) {
      if (erro) return callback(erro);
      
      callback(null, {
        id: this.lastID,
        nome,
        email,
        tipo_usuario,
        agencia_id
      });
    });
  });
}

// 🔴 ENCONTRAR USUÁRIO POR EMAIL
function encontrarPorEmail(email, callback) {
  const sql = 'SELECT * FROM usuarios WHERE email = ?';
  
  db.get(sql, [email], (erro, usuario) => {
    if (erro) return callback(erro);
    callback(null, usuario);
  });
}

// 🔴 VERIFICAR SENHA
function verificarSenha(email, senha, callback) {
  encontrarPorEmail(email, (erro, usuario) => {
    if (erro) return callback(erro);
    
    if (!usuario) {
      return callback(new Error('Usuário não encontrado'));
    }

    // Comparar senha fornecida com a armazenada (criptografada)
    bcrypt.compare(senha, usuario.senha_hash, (erro, senhaValida) => {
      if (erro) return callback(erro);
      
      if (!senhaValida) {
        return callback(new Error('Senha incorreta'));
      }

      callback(null, usuario);
    });
  });
}

// 🔴 LISTAR TODOS OS USUÁRIOS
function listarUsuarios(callback) {
  const sql = 'SELECT id, nome, email, tipo_usuario, agencia_id, data_criacao FROM usuarios';
  
  db.all(sql, [], (erro, usuarios) => {
    if (erro) return callback(erro);
    callback(null, usuarios);
  });
}

// 🔴 ATUALIZAR USUÁRIO
function atualizarUsuario(id, dados, callback) {
  const { nome, email, tipo_usuario, agencia_id } = dados;
  
  const sql = `
    UPDATE usuarios 
    SET nome = ?, email = ?, tipo_usuario = ?, agencia_id = ?
    WHERE id = ?
  `;

  db.run(sql, [nome, email, tipo_usuario, agencia_id, id], (erro) => {
    if (erro) return callback(erro);
    callback(null, { id, ...dados });
  });
}

// 🔴 DELETAR USUÁRIO
function deletarUsuario(id, callback) {
  const sql = 'DELETE FROM usuarios WHERE id = ?';
  
  db.run(sql, [id], (erro) => {
    if (erro) return callback(erro);
    callback(null, { mensagem: 'Usuário deletado com sucesso' });
  });
}

// Exportar todas as funções
module.exports = {
  criarUsuario,
  encontrarPorEmail,
  verificarSenha,
  listarUsuarios,
  atualizarUsuario,
  deletarUsuario
};