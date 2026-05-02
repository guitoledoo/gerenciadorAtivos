const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Conectar ao banco de dados SQLite
const db = new sqlite3.Database(path.join(__dirname, '../../database/database.db'), (erro) => {
  if (erro) {
    console.error('❌ Erro ao conectar no banco de dados:', erro.message);
  } else {
    console.log('✅ Conectado ao banco de dados SQLite');
  }
});

// Criar tabelas se não existirem
db.serialize(() => {
  // 🔴 TABELA 1: USUÁRIOS
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      senha_hash TEXT NOT NULL,
      tipo_usuario TEXT NOT NULL CHECK(tipo_usuario IN ('admin', 'gerente', 'tecnico')),
      agencia_id INTEGER,
      data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (agencia_id) REFERENCES agencias (id)
    )
  `, (erro) => {
    if (erro) console.error('Erro ao criar tabela usuarios:', erro);
    else console.log('✅ Tabela usuarios criada/verificada');
  });

  // 🔴 TABELA 2: AGÊNCIAS
  db.run(`
    CREATE TABLE IF NOT EXISTS agencias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL UNIQUE,
      tipo TEXT NOT NULL CHECK(tipo IN ('matriz', 'filial')),
      localizacao TEXT,
      telefone TEXT,
      data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (erro) => {
    if (erro) console.error('Erro ao criar tabela agencias:', erro);
    else console.log('✅ Tabela agencias criada/verificada');
  });

  // 🔴 TABELA 3: ATIVOS
  db.run(`
    CREATE TABLE IF NOT EXISTS ativos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      tipo TEXT NOT NULL,
      numero_serie TEXT UNIQUE,
      descricao TEXT,
      status TEXT NOT NULL CHECK(status IN ('em_uso', 'em_estoque', 'em_manutencao', 'descartado')),
      agencia_id INTEGER NOT NULL,
      usuario_responsavel INTEGER,
      data_aquisicao DATETIME,
      valor_aquisicao REAL,
      data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (agencia_id) REFERENCES agencias (id),
      FOREIGN KEY (usuario_responsavel) REFERENCES usuarios (id)
    )
  `, (erro) => {
    if (erro) console.error('Erro ao criar tabela ativos:', erro);
    else console.log('✅ Tabela ativos criada/verificada');
  });

  // 🔴 TABELA 4: HISTÓRICO DE STATUS
  db.run(`
    CREATE TABLE IF NOT EXISTS status_ativos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ativo_id INTEGER NOT NULL,
      status_anterior TEXT,
      status_novo TEXT NOT NULL,
      usuario_responsavel INTEGER,
      data_mudanca DATETIME DEFAULT CURRENT_TIMESTAMP,
      motivo TEXT,
      FOREIGN KEY (ativo_id) REFERENCES ativos (id),
      FOREIGN KEY (usuario_responsavel) REFERENCES usuarios (id)
    )
  `, (erro) => {
    if (erro) console.error('Erro ao criar tabela status_ativos:', erro);
    else console.log('✅ Tabela status_ativos criada/verificada');
  });
});

module.exports = db;