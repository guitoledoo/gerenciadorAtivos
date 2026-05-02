const db = require('../config/database');

// 🔴 CRIAR NOVA AGÊNCIA
function criarAgencia(dados, callback) {
  const { nome, tipo, localizacao, telefone } = dados;

  // Validar campos obrigatórios
  if (!nome || !tipo) {
    return callback(new Error('Nome e tipo são obrigatórios'));
  }

  // Validar se tipo é válido
  if (!['matriz', 'filial'].includes(tipo)) {
    return callback(new Error('Tipo deve ser "matriz" ou "filial"'));
  }

  // Verificar se já existe agência com esse nome
  const sqlVerificar = 'SELECT id FROM agencias WHERE nome = ?';
  
  db.get(sqlVerificar, [nome], (erro, existe) => {
    if (erro) return callback(erro);

    if (existe) {
      return callback(new Error('Já existe uma agência com este nome'));
    }

    // Se não existe, criar a nova agência
    const sql = `
      INSERT INTO agencias (nome, tipo, localizacao, telefone)
      VALUES (?, ?, ?, ?)
    `;

    db.run(sql, [nome, tipo, localizacao, telefone], function(erro) {
      if (erro) return callback(erro);

      callback(null, {
        id: this.lastID,
        nome,
        tipo,
        localizacao,
        telefone
      });
    });
  });
}

// 🔴 LISTAR TODAS AS AGÊNCIAS COM CONTAGEM DE ATIVOS
function listarAgencias(callback) {
  const sql = `
    SELECT 
      ag.id,
      ag.nome,
      ag.tipo,
      ag.localizacao,
      ag.telefone,
      ag.data_criacao,
      COUNT(a.id) as total_ativos
    FROM agencias ag
    LEFT JOIN ativos a ON ag.id = a.agencia_id
    GROUP BY ag.id
    ORDER BY ag.tipo DESC, ag.nome ASC
  `;

  db.all(sql, [], (erro, agencias) => {
    if (erro) return callback(erro);
    callback(null, agencias);
  });
}

// 🔴 OBTER AGÊNCIA POR ID COM SEUS ATIVOS
function obterAgenciaPorId(id, callback) {
  const sql = `
    SELECT 
      ag.id,
      ag.nome,
      ag.tipo,
      ag.localizacao,
      ag.telefone,
      ag.data_criacao
    FROM agencias ag
    WHERE ag.id = ?
  `;

  db.get(sql, [id], (erro, agencia) => {
    if (erro) return callback(erro);

    if (!agencia) {
      return callback(new Error('Agência não encontrada'));
    }

    // Obter ativos da agência
    const sqlAtivos = `
      SELECT id, nome, tipo, status, agencia_id
      FROM ativos
      WHERE agencia_id = ?
      ORDER BY data_criacao DESC
    `;

    db.all(sqlAtivos, [id], (erro, ativos) => {
      if (erro) return callback(erro);

      agencia.total_ativos = ativos.length;
      agencia.ativos = ativos;

      callback(null, agencia);
    });
  });
}

// 🔴 OBTER AGÊNCIA MATRIZ
function obterAgenciaMatriz(callback) {
  const sql = `
    SELECT id, nome, tipo, localizacao, telefone
    FROM agencias
    WHERE tipo = 'matriz'
    LIMIT 1
  `;

  db.get(sql, [], (erro, matriz) => {
    if (erro) return callback(erro);

    if (!matriz) {
      return callback(new Error('Agência matriz não encontrada'));
    }

    callback(null, matriz);
  });
}

// 🔴 ATUALIZAR AGÊNCIA
function atualizarAgencia(id, dados, callback) {
  const { nome, tipo, localizacao, telefone } = dados;

  const sql = `
    UPDATE agencias
    SET nome = ?, tipo = ?, localizacao = ?, telefone = ?
    WHERE id = ?
  `;

  db.run(sql, [nome, tipo, localizacao, telefone, id], (erro) => {
    if (erro) return callback(erro);
    callback(null, { id, ...dados });
  });
}

// 🔴 DELETAR AGÊNCIA (só se não tiver ativos)
function deletarAgencia(id, callback) {
  // Primeiro, contar ativos na agência
  const sqlContar = 'SELECT COUNT(*) as total FROM ativos WHERE agencia_id = ?';

  db.get(sqlContar, [id], (erro, resultado) => {
    if (erro) return callback(erro);

    if (resultado.total > 0) {
      return callback(new Error('Não é possível deletar agência que contém ativos'));
    }

    // Se não tem ativos, pode deletar
    const sqlDeletar = 'DELETE FROM agencias WHERE id = ?';

    db.run(sqlDeletar, [id], (erro) => {
      if (erro) return callback(erro);
      callback(null, { mensagem: 'Agência deletada com sucesso' });
    });
  });
}

// 🔴 CONTAR ATIVOS DE UMA AGÊNCIA
function contarAtivosAgencia(agenciaId, callback) {
  const sql = 'SELECT COUNT(*) as total FROM ativos WHERE agencia_id = ?';

  db.get(sql, [agenciaId], (erro, resultado) => {
    if (erro) return callback(erro);
    callback(null, resultado.total);
  });
}

// Exportar funções
module.exports = {
  criarAgencia,
  listarAgencias,
  obterAgenciaPorId,
  obterAgenciaMatriz,
  atualizarAgencia,
  deletarAgencia,
  contarAtivosAgencia
};