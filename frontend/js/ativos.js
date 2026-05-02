// 🔴 PÁGINA DE ATIVOS - JAVASCRIPT

// Executar quando página carregar
document.addEventListener('DOMContentLoaded', function() {
  verificarAutenticacao();
  exibirDadosUsuario();
  carregarAgencias();
  carregarAtivos();

  const botaoLogout = document.getElementById('botaoLogout');
  if (botaoLogout) {
    botaoLogout.addEventListener('click', handleLogout);
  }

  const formNovoAtivo = document.getElementById('formNovoAtivo');
  if (formNovoAtivo) {
    formNovoAtivo.addEventListener('submit', criarNovoAtivo);
  }

  // Fechar modal ao clicar fora dele
  window.onclick = function(event) {
    const modal = document.getElementById('modalNovoAtivo');
    if (event.target == modal) {
      fecharFormularioNovoAtivo();
    }
  };
});

// 🔴 CARREGAR AGÊNCIAS NO DROPDOWN
async function carregarAgencias() {
  try {
    const resposta = await fazerRequisicaoAutenticada('GET', '/api/agencias');

    if (resposta.erro) {
      console.error('Erro ao carregar agências:', resposta.mensagem);
      return;
    }

    const selectFiltro = document.getElementById('filtroAgencia');
    const selectFormulario = document.getElementById('inputAgencia');

    resposta.agencias.forEach(agencia => {
      const optionFiltro = document.createElement('option');
      optionFiltro.value = agencia.id;
      optionFiltro.textContent = agencia.nome + ' (' + agencia.tipo + ')';
      selectFiltro.appendChild(optionFiltro);

      const optionForm = document.createElement('option');
      optionForm.value = agencia.id;
      optionForm.textContent = agencia.nome;
      selectFormulario.appendChild(optionForm);
    });

  } catch (erro) {
    console.error('Erro ao carregar agências:', erro);
  }
}

// 🔴 CARREGAR ATIVOS
async function carregarAtivos() {
  try {
    const resposta = await fazerRequisicaoAutenticada('GET', '/api/ativos');

    if (resposta.erro) {
      exibirMensagem('Erro ao carregar ativos: ' + resposta.mensagem, 'erro');
      return;
    }

    const ativos = resposta.ativos || [];

    if (ativos.length === 0) {
      document.getElementById('corpoTabela').innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; color: #999;">Nenhum ativo cadastrado</td>
        </tr>
      `;
      return;
    }

    let html = '';
    ativos.forEach(ativo => {
      const statusClass = `status-${ativo.status}`;
      html += `
        <tr>
          <td>${ativo.id}</td>
          <td>${ativo.nome}</td>
          <td>${ativo.tipo}</td>
          <td><span class="status-badge ${statusClass}">${ativo.status.replace(/_/g, ' ')}</span></td>
          <td>${ativo.nome_agencia || 'N/A'}</td>
          <td>${ativo.usuario_responsavel || 'Não atribuído'}</td>
          <td>
            <div class="acoes">
              <button class="btn-acao btn-editar" onclick="abrirEditarAtivo(${ativo.id})">✏️ Editar</button>
              <button class="btn-acao btn-deletar" onclick="deletarAtivo(${ativo.id})">🗑️ Deletar</button>
              <button class="btn-acao btn-qrcode" onclick="abrirQRCode(${ativo.id})">📱 QR</button>
            </div>
          </td>
        </tr>
      `;
    });

    document.getElementById('corpoTabela').innerHTML = html;

  } catch (erro) {
    console.error('Erro ao carregar ativos:', erro);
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

// 🔴 ABRIR FORMULÁRIO DE NOVO ATIVO
function abrirFormularioNovoAtivo() {
  document.getElementById('modalNovoAtivo').style.display = 'flex';
}

// 🔴 FECHAR FORMULÁRIO DE NOVO ATIVO
function fecharFormularioNovoAtivo() {
  document.getElementById('modalNovoAtivo').style.display = 'none';
  document.getElementById('formNovoAtivo').reset();
}

// 🔴 CRIAR NOVO ATIVO
async function criarNovoAtivo(event) {
  event.preventDefault();

  const usuario = obterDadosUsuario();

  const dados = {
    nome: document.getElementById('inputNome').value,
    tipo: document.getElementById('inputTipo').value,
    numero_serie: document.getElementById('inputNumeroSerie').value,
    descricao: document.getElementById('inputDescricao').value,
    status: document.getElementById('inputStatus').value,
    agencia_id: parseInt(document.getElementById('inputAgencia').value),
    usuario_responsavel: usuario.id,
    valor_aquisicao: parseFloat(document.getElementById('inputValor').value) || 0,
    data_aquisicao: new Date().toISOString().split('T')[0]
  };

  if (!dados.nome || !dados.tipo || !dados.agencia_id) {
    exibirMensagem('Preenchimento obrigatório: Nome, Tipo e Agência', 'erro');
    return;
  }

  try {
    const resposta = await fazerRequisicaoAutenticada('POST', '/api/ativos', dados);

    if (resposta.erro) {
      exibirMensagem('Erro ao criar ativo: ' + resposta.mensagem, 'erro');
      return;
    }

    exibirMensagem('Ativo criado com sucesso!', 'sucesso');
    fecharFormularioNovoAtivo();
    carregarAtivos();

  } catch (erro) {
    console.error('Erro ao criar ativo:', erro);
    exibirMensagem('Erro ao criar ativo', 'erro');
  }
}

// 🔴 DELETAR ATIVO
async function deletarAtivo(id) {
  if (!confirm('Tem certeza que deseja deletar este ativo?')) {
    return;
  }

  try {
    const resposta = await fazerRequisicaoAutenticada('DELETE', `/api/ativos/${id}`);

    if (resposta.erro) {
      exibirMensagem('Erro ao deletar: ' + resposta.mensagem, 'erro');
      return;
    }

    exibirMensagem('Ativo deletado com sucesso!', 'sucesso');
    carregarAtivos();

  } catch (erro) {
    console.error('Erro ao deletar ativo:', erro);
    exibirMensagem('Erro ao deletar ativo', 'erro');
  }
}

// 🔴 ABRIR FORMULÁRIO DE EDITAR ATIVO
async function abrirEditarAtivo(id) {
  try {
    const resposta = await fazerRequisicaoAutenticada('GET', `/api/ativos/${id}`);

    if (resposta.erro) {
      exibirMensagem('Erro ao carregar ativo: ' + resposta.mensagem, 'erro');
      return;
    }

    alert(`Editar: ${resposta.ativo.nome}\nFuncionalidade em desenvolvimento`);

  } catch (erro) {
    console.error('Erro ao carregar ativo:', erro);
  }
}

// 🔴 ABRIR QR CODE
function abrirQRCode(id) {
  window.location.href = `../pages/ficha.html?id=${id}`;
}

// 🔴 APLICAR FILTROS
function aplicarFiltros() {
  const nome = document.getElementById('filtroNome').value.toLowerCase();
  const status = document.getElementById('filtroStatus').value;
  const agencia = document.getElementById('filtroAgencia').value;

  const linhas = document.querySelectorAll('#corpoTabela tr');

  linhas.forEach(linha => {
    const celulas = linha.querySelectorAll('td');

    if (celulas.length > 0) {
      const nomeLinha = celulas[1].textContent.toLowerCase();
      const statusLinha = celulas[3].textContent.toLowerCase();
      const agenciaLinha = celulas[4].textContent.toLowerCase();

      const contemNome = nomeLinha.includes(nome);
      const contemStatus = !status || statusLinha.includes(status);
      const contemAgencia = !agencia || agenciaLinha.includes(agencia);

      linha.style.display = (contemNome && contemStatus && contemAgencia) ? '' : 'none';
    }
  });
}

// 🔴 LIMPAR FILTROS
function limparFiltros() {
  document.getElementById('filtroNome').value = '';
  document.getElementById('filtroStatus').value = '';
  document.getElementById('filtroAgencia').value = '';

  const linhas = document.querySelectorAll('#corpoTabela tr');
  linhas.forEach(linha => {
    linha.style.display = '';
  });
}

// 🔴 EXIBIR MENSAGEM
function exibirMensagem(texto, tipo) {
  const divMensagem = document.getElementById('divMensagem');

  let classe = 'mensagem-erro';
  if (tipo === 'sucesso') classe = 'mensagem-sucesso';

  divMensagem.innerHTML = `<div class="mensagem ${classe}">${texto}</div>`;

  setTimeout(() => {
    divMensagem.innerHTML = '';
  }, 3000);
}

// 🔴 CARREGAR PÁGINA (NAVEGAÇÃO) - CORRIGIDO
function carregarPagina(nomePagina) {
  // Remover classe ativa de todos os items
  document.querySelectorAll('.menu-item').forEach(item => {
    item.classList.remove('ativo');
  });

  // Adicionar classe ativa ao item clicado
  if (nomePagina === 'home') {
    document.getElementById('menuHome').classList.add('ativo');
    window.location.href = 'home.html';
  } else if (nomePagina === 'ativos') {
    document.getElementById('menuAtivos').classList.add('ativo');
    // ❌ NÃO FAZER NADA - JÁ ESTAMOS EM ATIVOS
  } else if (nomePagina === 'agencias') {
    document.getElementById('menuAgencias').classList.add('ativo');
    window.location.href = 'agencias.html';
  }
}