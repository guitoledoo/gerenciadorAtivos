// 🔴 AUTENTICAÇÃO DO FRONTEND

// 🔴 EXECUTAR QUANDO A PÁGINA CARREGAR
document.addEventListener('DOMContentLoaded', function() {
  // Event listener para formulário de login
  const formLogin = document.getElementById('formLogin');
  if (formLogin) {
    formLogin.addEventListener('submit', handleLogin);
  }

  // Event listener para formulário de registro
  const formRegistro = document.getElementById('formRegistro');
  if (formRegistro) {
    formRegistro.addEventListener('submit', handleRegistro);
  }

  // Event listener para botão de logout
  const botaoLogout = document.getElementById('botaoLogout');
  if (botaoLogout) {
    botaoLogout.addEventListener('click', handleLogout);
  }
});

// 🔴 FUNÇÃO DE LOGIN
async function handleLogin(event) {
  event.preventDefault();

  const email = document.getElementById('email').value;
  const senha = document.getElementById('senha').value;

  // Validações
  if (!email || !senha) {
    exibirErro('Email e senha são obrigatórios');
    return;
  }

  // Mostrar carregando
  document.getElementById('carregando').style.display = 'block';
  document.getElementById('formLogin').style.display = 'none';

  // Chamar API de login
  const resposta = await fazerRequisicao('POST', '/api/autenticacao/login', {
    email: email,
    senha: senha
  });

  // Esconder carregando
  document.getElementById('carregando').style.display = 'none';
  document.getElementById('formLogin').style.display = 'block';

  if (resposta.erro) {
    exibirErro(resposta.mensagem || 'Erro ao fazer login');
    return;
  }

  // Login bem-sucedido
  guardarToken(resposta.token);
  guardarDadosUsuario(resposta.usuario);

  exibirSucesso('Login realizado com sucesso! Redirecionando...');

  // Redirecionar para home após 1.5 segundo
  setTimeout(() => {
    window.location.href = '../pages/home.html';
  }, 1500);
}

// 🔴 FUNÇÃO DE REGISTRO
async function handleRegistro(event) {
  event.preventDefault();

  const nome = document.getElementById('nome').value;
  const email = document.getElementById('email').value;
  const senha = document.getElementById('senha').value;
  const senhaConfirm = document.getElementById('senhaConfirm').value;

  // Validações
  if (!nome || !email || !senha || !senhaConfirm) {
    exibirErro('Todos os campos são obrigatórios');
    return;
  }

  if (senha.length < 6) {
    exibirErro('Senha deve ter no mínimo 6 caracteres');
    return;
  }

  if (senha !== senhaConfirm) {
    exibirErro('As senhas não conferem');
    return;
  }

  // Validar email
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regexEmail.test(email)) {
    exibirErro('Email inválido');
    return;
  }

  // Mostrar carregando
  document.getElementById('carregando').style.display = 'block';
  document.getElementById('formRegistro').style.display = 'none';

  // Chamar API de registro
  const resposta = await fazerRequisicao('POST', '/api/autenticacao/registrar', {
    nome: nome,
    email: email,
    senha: senha,
    tipo_usuario: 'tecnico', // Padrão é técnico
    agencia_id: 1
  });

  // Esconder carregando
  document.getElementById('carregando').style.display = 'none';
  document.getElementById('formRegistro').style.display = 'block';

  if (resposta.erro) {
    exibirErro(resposta.mensagem || 'Erro ao registrar');
    return;
  }

  // Registro bem-sucedido
  exibirSucesso('Cadastro realizado com sucesso! Redirecionando para login...');

  setTimeout(() => {
    window.location.href = '../pages/login.html';
  }, 1500);
}

// 🔴 FUNÇÃO DE LOGOUT
function handleLogout() {
  removerToken();
  window.location.href = '../pages/login.html';
}

// 🔴 FUNÇÃO AUXILIAR: EXIBIR ERRO
function exibirErro(mensagem) {
  const divErro = document.getElementById('msgErro');
  if (divErro) {
    divErro.textContent = mensagem;
    divErro.style.display = 'block';
    divErro.style.backgroundColor = '#f8d7da';
    divErro.style.color = '#721c24';
  }
}

// 🔴 FUNÇÃO AUXILIAR: EXIBIR SUCESSO
function exibirSucesso(mensagem) {
  const divSucesso = document.getElementById('msgSucesso');
  if (divSucesso) {
    divSucesso.textContent = mensagem;
    divSucesso.style.display = 'block';
    divSucesso.style.backgroundColor = '#d4edda';
    divSucesso.style.color = '#155724';
  }
}

// 🔴 VERIFICAR SE ESTÁ AUTENTICADO
function verificarAutenticacao() {
  const token = obterToken();
  const paginaAtual = window.location.pathname;

  // Se não tem token E não está em login/registro, redireciona
  if (!token && !paginaAtual.includes('login') && !paginaAtual.includes('registro')) {
    window.location.href = '../pages/login.html';
  }

  // Se tem token E está em login/registro, redireciona para home
  if (token && (paginaAtual.includes('login') || paginaAtual.includes('registro'))) {
    window.location.href = '../pages/home.html';
  }
}