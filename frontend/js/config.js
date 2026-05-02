// 🔴 CONFIGURAÇÕES DO FRONTEND

// URL do servidor backend
const API_URL = 'http://localhost:5000';

// 🔴 OBTER TOKEN DO LOCALSTORAGE
function obterToken() {
  return localStorage.getItem('token_autenticacao');
}

// 🔴 GUARDAR TOKEN NO LOCALSTORAGE
function guardarToken(token) {
  localStorage.setItem('token_autenticacao', token);
}

// 🔴 REMOVER TOKEN DO LOCALSTORAGE
function removerToken() {
  localStorage.removeItem('token_autenticacao');
  localStorage.removeItem('usuario_dados');
}

// 🔴 FAZER REQUISIÇÃO HTTP COM AUTENTICAÇÃO
async function fazerRequisicaoAutenticada(metodo, rota, dados = null) {
  const token = obterToken();

  const headers = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const opcoes = {
    method: metodo,
    headers: headers
  };

  if (dados) {
    opcoes.body = JSON.stringify(dados);
  }

  try {
    const resposta = await fetch(`${API_URL}${rota}`, opcoes);
    const dados = await resposta.json();
    return dados;
  } catch (erro) {
    return { erro: true, mensagem: 'Erro na comunicação com servidor' };
  }
}

// 🔴 FAZER REQUISIÇÃO HTTP SEM AUTENTICAÇÃO
async function fazerRequisicao(metodo, rota, dados = null) {
  const headers = {
    'Content-Type': 'application/json'
  };

  const opcoes = {
    method: metodo,
    headers: headers
  };

  if (dados) {
    opcoes.body = JSON.stringify(dados);
  }

  try {
    const resposta = await fetch(`${API_URL}${rota}`, opcoes);
    const dados = await resposta.json();
    return dados;
  } catch (erro) {
    return { erro: true, mensagem: 'Erro na comunicação com servidor' };
  }
}

// 🔴 GUARDAR DADOS DO USUÁRIO LOGADO
function guardarDadosUsuario(usuario) {
  localStorage.setItem('usuario_dados', JSON.stringify(usuario));
}

// 🔴 OBTER DADOS DO USUÁRIO LOGADO
function obterDadosUsuario() {
  const dados = localStorage.getItem('usuario_dados');
  return dados ? JSON.parse(dados) : null;
}

// 🔴 VERIFICAR SE USUÁRIO ESTÁ AUTENTICADO
function estaAutenticado() {
  return !!obterToken();
}