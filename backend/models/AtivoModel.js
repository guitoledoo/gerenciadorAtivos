const db = require('../config/database');

// 🔴 CRIAR NOVO ATIVO
function criarAtivo(dados, callback) {
  const { nome, tipo, numero_serie, descricao, status, agencia_id, usuario_responsavel, data_aquisicao, valor_aquisicao } = dados;

  // Validar campos obrigatórios
  if (!nome || !tipo || !status || !agencia_id) {
    return callback(new Error('Nome, tipo, status e agência são obrigatórios'));
  }

  // Inserir ativo
  const sqlAtivo = `
    INSERT INTO ativos (nome, tipo, numero_serie, descricao, status, agencia_id, usuario_responsavel, data_aquisicao, valor_aquisicao)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(
    sqlAtivo,
    [nome, tipo, numero_serie, descricao, status, agencia_id, usuario_responsavel, data_aquisicao, valor_aquisicao],
    function(erro) {
      if (erro) return callback(erro);

      const ativoId = this.lastID;

      // Registrar no histórico de status
      const sqlHistorico = `
        INSERT INTO status_ativos (ativo_id, status_anterior, status_novo, usuario_responsavel, motivo)
        VALUES (?, NULL, ?, ?, 'Ativo criado')
      `;

      db.run(sqlHistorico, [ativoId, status, usuario_responsavel], (erro) => {
        if (erro) return callback(erro);

        callback(null, {
          id: ativoId,
          nome,
          tipo,
          numero_serie,
          status,
          agencia_id
        });
      });
    }
  );
}

// 🔴 LISTAR TODOS OS ATIVOS (ou filtrá-los por agência)
function listarAtivos(agenciaId, callback) {
  let sql = `
    SELECT a.*, ag.nome as nome_agencia
    FROM ativos a
    LEFT JOIN agencias ag ON a.agencia_id = ag.id
  `;

  let parametros = [];

  if (agenciaId) {
    sql += ' WHERE a.agencia_id = ?';
    parametros = [agenciaId];
  }

  sql += ' ORDER BY a.data_criacao DESC';

  db.all(sql, parametros, (erro, ativos) => {
    if (erro) return callback(erro);
    callback(null, ativos);
  });
}

// 🔴 LISTAR ATIVOS POR AGÊNCIA ESPECÍFICA
function listarAtivosPorAgencia(agenciaId, callback) {
  const sql = `
    SELECT a.*, ag.nome as nome_agencia
    FROM ativos a
    LEFT JOIN agencias ag ON a.agencia_id = ag.id
    WHERE a.agencia_id = ?
    ORDER BY a.data_criacao DESC
  `;

  db.all(sql, [agenciaId], (erro, ativos) => {
    if (erro) return callback(erro);
    callback(null, ativos);
  });
}

// 🔴 OBTER ATIVO POR ID
function obterAtivoPorId(id, callback) {
  const sql = `
    SELECT a.*, ag.nome as nome_agencia
    FROM ativos a
    LEFT JOIN agencias ag ON a.agencia_id = ag.id
    WHERE a.id = ?
  `;

  db.get(sql, [id], (erro, ativo) => {
    if (erro) return callback(erro);
    if (!ativo) return callback(new Error('Ativo não encontrado'));
    callback(null, ativo);
  });
}

// 🔴 ATUALIZAR ATIVO (e registrar mudança de status se houver)
function atualizarAtivo(id, dados, callback) {
  const { nome, tipo, descricao, status, agencia_id, usuario_responsavel, valor_aquisicao } = dados;

  // Primeiro, obter o status anterior
  obterAtivoPorId(id, (erro, ativoAntigo) => {
    if (erro) return callback(erro);

    const sqlAtualizar = `
      UPDATE ativos
      SET nome = ?, tipo = ?, descricao = ?, status = ?, agencia_id = ?, usuario_responsavel = ?, valor_aquisicao = ?
      WHERE id = ?
    `;

    db.run(
      sqlAtualizar,
      [nome, tipo, descricao, status, agencia_id, usuario_responsavel, valor_aquisicao, id],
      (erro) => {
        if (erro) return callback(erro);

        // Se mudou de status, registrar no histórico
        if (status && status !== ativoAntigo.status) {
          const sqlHistorico = `
            INSERT INTO status_ativos (ativo_id, status_anterior, status_novo, usuario_responsavel, motivo)
            VALUES (?, ?, ?, ?, ?)
          `;

          const motivo = agencia_id !== ativoAntigo.agencia_id 
            ? `Transferido de agência` 
            : 'Status atualizado';

          db.run(
            sqlHistorico,
            [id, ativoAntigo.status, status, usuario_responsavel, motivo],
            (erro) => {
              if (erro) return callback(erro);
              callback(null, { id, ...dados });
            }
          );
        } else {
          callback(null, { id, ...dados });
        }
      }
    );
  });
}

// 🔴 DELETAR ATIVO
function deletarAtivo(id, callback) {
  // Deletar histórico primeiro
  const sqlHistorico = 'DELETE FROM status_ativos WHERE ativo_id = ?';
  
  db.run(sqlHistorico, [id], (erro) => {
    if (erro) return callback(erro);

    // Depois deletar o ativo
    const sqlAtivo = 'DELETE FROM ativos WHERE id = ?';
    
    db.run(sqlAtivo, [id], (erro) => {
      if (erro) return callback(erro);
      callback(null, { mensagem: 'Ativo deletado com sucesso' });
    });
  });
}

// 🔴 OBTER HISTÓRICO DE STATUS
function obterHistoricoStatus(ativoId, callback) {
  const sql = `
    SELECT * FROM status_ativos
    WHERE ativo_id = ?
    ORDER BY data_mudanca DESC
  `;

  db.all(sql, [ativoId], (erro, historico) => {
    if (erro) return callback(erro);
    callback(null, historico);
  });
}

// Exportar funções
module.exports = {
  criarAtivo,
  listarAtivos,
  listarAtivosPorAgencia,
  obterAtivoPorId,
  atualizarAtivo,
  deletarAtivo,
  obterHistoricoStatus
};