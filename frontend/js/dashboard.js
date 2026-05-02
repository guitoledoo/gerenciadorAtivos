// 🔴 DASHBOARD - CARREGAMENTO E FUNÇÕES

// Executar quando página carregar
document.addEventListener('DOMContentLoaded', function() {
  // Verificar autenticação
  verificarAutenticacao();

  // Carregar dados
  exibirDadosUsuario();
  carregarDashboard();

  // Event listener para logout
  const botaoLogout = document.getElementById('botaoLogout');
  if (botaoLogout) {
    botaoLogout.addEventListener('click', handleLogout);
  }
});

// 🔴 EXIBIR DADOS DO USUÁRIO NO HEADER
function exibirDadosUsuario() {
  const usuario = obterDadosUsuario();

  if (!usuario) {
    window.location.href = '../pages/login.html';
    return;
  }

  // Mostrar nome e tipo do usuário
  document.getElementById('nomeUsuario').textContent = usuario.nome;
  document.getElementById('tipoUsuario').textContent = usuario.tipo_usuario.charAt(0).toUpperCase() + usuario.tipo_usuario.slice(1);

  // Mostrar avatar (primeira letra do nome)
  const primeiraLetra = usuario.nome.charAt(0).toUpperCase();
  document.getElementById('avatarUsuario').textContent = primeiraLetra;
}

// 🔴 CARREGAR DASHBOARD
async function carregarDashboard() {
  try {
    // Buscar todos os ativos
    const respostaAtivos = await fazerRequisicaoAutenticada('GET', '/api/ativos');
    
    if (respostaAtivos.erro) {
      console.error('Erro ao buscar ativos:', respostaAtivos.mensagem);
      return;
    }

    const ativos = respostaAtivos.ativos || [];

    // Contar por status
    let emUso = 0;
    let emEstoque = 0;
    let emManutencao = 0;
    let descartado = 0;

    ativos.forEach(ativo => {
      if (ativo.status === 'em_uso') emUso++;
      else if (ativo.status === 'em_estoque') emEstoque++;
      else if (ativo.status === 'em_manutencao') emManutencao++;
      else if (ativo.status === 'descartado') descartado++;
    });

    // Atualizar cards
    document.getElementById('totalEmUso').textContent = emUso;
    document.getElementById('totalEmEstoque').textContent = emEstoque;
    document.getElementById('totalEmManutencao').textContent = emManutencao;
    document.getElementById('totalDescartado').textContent = descartado;
    document.getElementById('totalAtivos').textContent = ativos.length;

    // Buscar agências
    const respostaAgencias = await fazerRequisicaoAutenticada('GET', '/api/agencias');
    if (!respostaAgencias.erro) {
      document.getElementById('totalAgencias').textContent = respostaAgencias.total || 0;
    }

    // Carregar estatísticas e ativos recentes
    carregarEstatisticas(ativos);
    carregarAtivosRecentes(ativos);

  } catch (erro) {
    console.error('Erro ao carregar dashboard:', erro);
  }
}

// 🔴 CARREGAR ESTATÍSTICAS (DISTRIBUIÇÃO POR TIPO)
function carregarEstatisticas(ativos) {
  // Contar por tipo
  const tiposCont = {};

  ativos.forEach(ativo => {
    const tipo = ativo.tipo || 'Outro';
    tiposCont[tipo] = (tiposCont[tipo] || 0) + 1;
  });

  // Exibir em lista
  let html = '';
  Object.entries(tiposCont).forEach(([tipo, count]) => {
    html += `
      <div class="estatistica-item">
        <span class="estatistica-label">${tipo}</span>
        <span class="estatistica-valor">${count}</span>
      </div>
    `;
  });

  document.getElementById('estatisticasTipo').innerHTML = html || '<p>Nenhum ativo registrado</p>';
}

// 🔴 CARREGAR ATIVOS RECENTES
function carregarAtivosRecentes(ativos) {
  // Ordenar por data de criação (mais recentes primeiro)
  const recentes = ativos.slice(0, 5);

  if (recentes.length === 0) {
    document.getElementById('ativosRecentes').innerHTML = '<p style="text-align: center; color: #999;">Nenhum ativo registrado</p>';
    return;
  }

  let html = '<table style="width: 100%; border-collapse: collapse;">';
  html += `
    <thead>
      <tr style="border-bottom: 2px solid var(--cor-primaria);">
        <th style="text-align: left; padding: 10px;">Nome</th>
        <th style="text-align: left; padding: 10px;">Tipo</th>
        <th style="text-align: left; padding: 10px;">Status</th>
      </tr>
    </thead>
    <tbody>
  `;

  recentes.forEach(ativo => {
    const statusClass = `status-${ativo.status}`;
    html += `
      <tr style="border-bottom: 1px solid #eee;">
        <td style="padding: 10px;">${ativo.nome}</td>
        <td style="padding: 10px;">${ativo.tipo}</td>
        <td style="padding: 10px;">
          <span class="badge badge-${ativo.status}">${ativo.status.replace(/_/g, ' ')}</span>
        </td>
      </tr>
    `;
  });

  html += '</tbody></table>';
  document.getElementById('ativosRecentes').innerHTML = html;
}

// 🔴 CARREGAR PÁGINA (NAVEGAÇÃO)
function carregarPagina(nomePagina) {
  // Atualizar menu ativo
  document.querySelectorAll('.menu-item').forEach(item => {
    item.classList.remove('ativo');
  });

  if (nomePagina === 'home') {
    document.getElementById('menuHome').classList.add('ativo');
    carregarDashboard();
  } else if (nomePagina === 'ativos') {
    document.getElementById('menuAtivos').classList.add('ativo');
    window.location.href = 'ativos.html';
  } else if (nomePagina === 'agencias') {
    document.getElementById('menuAgencias').classList.add('ativo');
    window.location.href = 'agencias.html';
  } else if (nomePagina === 'usuarios') {
    document.getElementById('menuUsuarios').classList.add('ativo');
    window.location.href = 'usuarios.html';
  }
}