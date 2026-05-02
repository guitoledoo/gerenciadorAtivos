// 🔴 PÁGINA DE AGÊNCIAS - JAVASCRIPT

// Executar quando página carregar
document.addEventListener('DOMContentLoaded', function() {
  verificarAutenticacao();
  exibirDadosUsuario();
  carregarAgencias();

  const botaoLogout = document.getElementById('botaoLogout');
  if (botaoLogout) {
    botaoLogout.addEventListener('click', handleLogout);
  }

  const formNovaAgencia = document.getElementById('formNovaAgencia');
  if (formNovaAgencia) {
    formNovaAgencia.addEventListener('submit', criarNovaAgencia);
  }

  // Fechar modal ao clicar fora
  window.onclick = function(event) {
    const modal = document.getElementById('modalNovaAgencia');
    if (event.target == modal) {
      fecharFormularioNovaAgencia();
    }
  };
});

// 🔴 CARREGAR AGÊNCIAS
async function carregarAgencias() {
  try {
    const resposta = await fazerRequisicaoAutenticada('GET', '/api/agencias');

    if (resposta.erro) {
      exibirMensagemAgencia('Erro ao carregar agências: ' + resposta.mensagem, 'erro');
      return;
    }

    const agencias = resposta.agencias || [];

    if (agencias.length === 0) {
      document.getElementById('corpoTabela').innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; color: #999;">Nenhuma agência cadastrada</td>
        </tr>
      `;
      return;
    }

    // Preencher tabela
    let html = '';
    agencias.forEach(agencia => {
      const badgeTipo = agencia.tipo === 'matriz' ? 'badge-matriz' : 'badge-filial';
      const tipoTexto = agencia.tipo.charAt(0).toUpperCase() + agencia.tipo.slice(1);

      html += `
        <tr>
          <td>${agencia.id}</td>
          <td>${agencia.nome}</td>
          <td><span class="badge-tipo ${badgeTipo}">${tipoTexto}</span></td>
          <td>${agencia.localizacao || 'N/A'}</td>
          <td>${agencia.telefone || 'N/A'}</td>
          <td><strong>${agencia.total_ativos || 0}</strong></td>
          <td>
            <div class="acoes">
              <button class="btn-acao btn-editar" onclick="abrirEditarAgencia(${agencia.id})">✏️ Editar</button>
              <button class="btn-acao btn-deletar" onclick="deletarAgencia(${agencia.id})">🗑️ Deletar</button>
            </div>
          </td>
        </tr>
      `;
    });

    document.getElementById('corpoTabela').innerHTML = html;

  } catch (erro) {
    console.error('Erro ao carregar agências:', erro);
  }
}

// 🔴 EXIBIR DADOS DO USUÁRIO
function exibirDadosUsuario() {
  const usuario = obterDadosUsuario();

  if (!usuario) {
    window.location.href = '../pages/login.html';
    return;
  }

  document.getElementById('nomeUsuario').textContent = usuario.nome;
  document.getElementById('tipoUsuario').textContent = usuario.tipo_usuario.charAt(0).toUpperCase() + usuario.tipo_usuario.slice(1);

  const primeiraLetra = usuario.nome.charAt(0).toUpperCase();
  document.getElementById('avatarUsuario').textContent = primeiraLetra;
}

// 🔴 ABRIR FORMULÁRIO DE NOVA AGÊNCIA
function abrirFormularioNovaAgencia() {
  document.getElementById('modalNovaAgencia').style.display = 'flex';
}

// 🔴 FECHAR FORMULÁRIO DE NOVA AGÊNCIA
function fecharFormularioNovaAgencia() {
  document.getElementById('modalNovaAgencia').style.display = 'none';
  document.getElementById('formNovaAgencia').reset();
}

// 🔴 CRIAR NOVA AGÊNCIA
async function criarNovaAgencia(event) {
  event.preventDefault();

  const dados = {
    nome: document.getElementById('inputNome').value,
    tipo: document.getElementById('inputTipo').value,
    localizacao: document.getElementById('inputLocalizacao').value,
    telefone: document.getElementById('inputTelefone').value
  };

  // Validações
  if (!dados.nome || !dados.tipo) {
    exibirMensagemAgencia('Preenchimento obrigatório: Nome e Tipo', 'erro');
    return;
  }

  try {
    const resposta = await fazerRequisicaoAutenticada('POST', '/api/agencias', dados);

    if (resposta.erro) {
      exibirMensagemAgencia('Erro ao criar agência: ' + resposta.mensagem, 'erro');
      return;
    }

    exibirMensagemAgencia('Agência criada com sucesso!', 'sucesso');
    fecharFormularioNovaAgencia();
    carregarAgencias();

  } catch (erro) {
    console.error('Erro ao criar agência:', erro);
    exibirMensagemAgencia('Erro ao criar agência', 'erro');
  }
}

// 🔴 DELETAR AGÊNCIA
async function deletarAgencia(id) {
  if (!confirm('Tem certeza que deseja deletar esta agência?')) {
    return;
  }

  try {
    const resposta = await fazerRequisicaoAutenticada('DELETE', `/api/agencias/${id}`);

    if (resposta.erro) {
      exibirMensagemAgencia('Erro ao deletar: ' + resposta.mensagem, 'erro');
      return;
    }

    exibirMensagemAgencia('Agência deletada com sucesso!', 'sucesso');
    carregarAgencias();

  } catch (erro) {
    console.error('Erro ao deletar agência:', erro);
    exibirMensagemAgencia('Erro ao deletar agência', 'erro');
  }
}

// 🔴 ABRIR FORMULÁRIO DE EDITAR AGÊNCIA
async function abrirEditarAgencia(id) {
  try {
    const resposta = await fazerRequisicaoAutenticada('GET', `/api/agencias/${id}`);

    if (resposta.erro) {
      exibirMensagemAgencia('Erro ao carregar agência: ' + resposta.mensagem, 'erro');
      return;
    }

    // Implementar modal de edição depois
    alert(`Editar: ${resposta.agencia.nome}\nFuncionalidade em desenvolvimento`);

  } catch (erro) {
    console.error('Erro ao carregar agência:', erro);
  }
}

// 🔴 APLICAR FILTROS
function aplicarFiltrosAgencia() {
  const nome = document.getElementById('filtroNome').value.toLowerCase();
  const tipo = document.getElementById('filtroTipo').value.toLowerCase();

  const linhas = document.querySelectorAll('#corpoTabela tr');

  linhas.forEach(linha => {
    const celulas = linha.querySelectorAll('td');

    if (celulas.length > 0) {
      const nomeLinha = celulas[1].textContent.toLowerCase();
      const tipoLinha = celulas[2].textContent.toLowerCase();

      const contemNome = nomeLinha.includes(nome);
      const contemTipo = !tipo || tipoLinha.includes(tipo);

      linha.style.display = (contemNome && contemTipo) ? '' : 'none';
    }
  });
}

// 🔴 LIMPAR FILTROS
function limparFiltrosAgencia() {
  document.getElementById('filtroNome').value = '';
  document.getElementById('filtroTipo').value = '';

  const linhas = document.querySelectorAll('#corpoTabela tr');
  linhas.forEach(linha => {
    linha.style.display = '';
  });
}

// 🔴 EXIBIR MENSAGEM
function exibirMensagemAgencia(texto, tipo) {
  const divMensagem = document.getElementById('divMensagem');

  let classe = 'mensagem-erro';
  if (tipo === 'sucesso') classe = 'mensagem-sucesso';

  divMensagem.innerHTML = `<div class="mensagem ${classe}">${texto}</div>`;

  // Auto-ocultar após 3 segundos
  setTimeout(() => {
    divMensagem.innerHTML = '';
  }, 3000);
}

// 🔴 CARREGAR PÁGINA (NAVEGAÇÃO)
function carregarPagina(nomePagina) {
  document.querySelectorAll('.menu-item').forEach(item => {
    item.classList.remove('ativo');
  });

  if (nomePagina === 'home') {
    document.getElementById('menuHome').classList.add('ativo');
    window.location.href = 'home.html';
  } else if (nomePagina === 'ativos') {
    document.getElementById('menuAtivos').classList.add('ativo');
    window.location.href = 'ativos.html';
  } else if (nomePagina === 'agencias') {
    document.getElementById('menuAgencias').classList.add('ativo');
  }
}