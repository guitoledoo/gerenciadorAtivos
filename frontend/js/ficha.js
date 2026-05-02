// 🔴 PÁGINA DE FICHA DO ATIVO - JAVASCRIPT

// Executar quando página carregar
document.addEventListener('DOMContentLoaded', function() {
  const ativoId = obterIdAtivoDaURL();
  
  if (!ativoId) {
    exibirErroFicha('ID do ativo não foi fornecido');
    return;
  }

  carregarFicha(ativoId);
});

// 🔴 OBTER ID DO ATIVO DA URL (suporta ambas: /ficha/5 ou /ficha?id=5)
function obterIdAtivoDaURL() {
  // Primeiro, tenta pela query param
  const urlParams = new URLSearchParams(window.location.search);
  const idParam = urlParams.get('id');
  
  if (idParam) {
    return idParam;
  }

  // Se não encontrar, tenta pelo pathname
  const partes = window.location.pathname.split('/');
  return partes[partes.length - 1];
}

// 🔴 CARREGAR FICHA COMPLETA
async function carregarFicha(ativoId) {
  try {
    // Buscar dados do ativo
    const respAtivo = await fazerRequisicaoAutenticada('GET', `/api/ativos/${ativoId}`);

    if (respAtivo.erro) {
      exibirErroFicha('Ativo não encontrado: ' + respAtivo.mensagem);
      return;
    }

    const ativo = respAtivo.ativo;

    // Buscar QR code
    const respQR = await fazerRequisicaoAutenticada('GET', `/api/ativos/${ativoId}/qrcode`);
    const qrCodeBase64 = respQR.erro ? null : respQR.qrcode;

    // Buscar histórico
    const respHistorico = await fazerRequisicaoAutenticada('GET', `/api/ativos/${ativoId}/historico`);
    const historico = respHistorico.erro ? [] : respHistorico.historico || [];

    // Preencher a ficha
    preencherFicha(ativo, qrCodeBase64, historico);

  } catch (erro) {
    console.error('Erro ao carregar ficha:', erro);
    exibirErroFicha('Erro ao carregar ficha do ativo');
  }
}

// 🔴 PREENCHER FICHA COM DADOS
function preencherFicha(ativo, qrCode, historico) {
  const statusClass = `status-${ativo.status}`;
  const statusTexto = ativo.status.replace(/_/g, ' ').toUpperCase();

  let html = `
    <!-- INFORMAÇÕES GERAIS -->
    <div class="secao-ficha">
      <h2 class="secao-titulo">📦 Informações Gerais</h2>
      
      <div class="grid-info">
        <div class="info-item">
          <span class="info-label">ID</span>
          <span class="info-valor">#${ativo.id}</span>
        </div>
        
        <div class="info-item">
          <span class="info-label">Nome</span>
          <span class="info-valor">${ativo.nome}</span>
        </div>
        
        <div class="info-item">
          <span class="info-label">Tipo</span>
          <span class="info-valor">${ativo.tipo}</span>
        </div>
        
        <div class="info-item">
          <span class="info-label">Status</span>
          <span class="status-badge ${statusClass}">${statusTexto}</span>
        </div>
      </div>

      <div class="grid-info">
        <div class="info-item">
          <span class="info-label">Número de Série</span>
          <span class="info-valor">${ativo.numero_serie || 'Não informado'}</span>
        </div>
        
        <div class="info-item">
          <span class="info-label">Agência</span>
          <span class="info-valor">${ativo.nome_agencia || 'N/A'}</span>
        </div>
        
        <div class="info-item">
          <span class="info-label">Data de Aquisição</span>
          <span class="info-valor">${formatarData(ativo.data_aquisicao) || 'Não informado'}</span>
        </div>

        <div class="info-item">
          <span class="info-label">Valor de Aquisição</span>
          <span class="info-valor">R$ ${formatarValor(ativo.valor_aquisicao)}</span>
        </div>
      </div>

      ${ativo.descricao ? `
        <div class="info-item" style="margin-top: 15px;">
          <span class="info-label">Descrição</span>
          <span class="info-valor">${ativo.descricao}</span>
        </div>
      ` : ''}
    </div>

    <!-- QR CODE -->
    <div class="secao-ficha">
      <h2 class="secao-titulo">📱 Código QR</h2>
      <div class="qrcode-container">
  `;

  if (qrCode) {
    html += `<img src="${qrCode}" alt="QR Code do ativo">`;
  } else {
    html += `<p style="color: #999;">QR code não disponível</p>`;
  }

  html += `
      </div>
    </div>

    <!-- HISTÓRICO DE MUDANÇAS -->
    <div class="secao-ficha">
      <h2 class="secao-titulo">📜 Histórico de Mudanças</h2>
  `;

  if (historico.length === 0) {
    html += `<p style="color: #999;">Nenhuma mudança registrada</p>`;
  } else {
    historico.forEach(item => {
      const dataFormatada = formatarData(item.data_mudanca);
      const statusAnterior = item.status_anterior ? item.status_anterior.replace(/_/g, ' ') : 'Criação';
      const statusNovo = item.status_novo.replace(/_/g, ' ');

      html += `
        <div class="historico-item">
          <div class="historico-data">📅 ${dataFormatada}</div>
          <div class="historico-status">
            <span style="color: #666; font-size: 13px;">${statusAnterior}</span>
            <span style="color: var(--cor-primaria); font-weight: bold;">→</span>
            <span style="color: var(--cor-primaria); font-weight: bold;">${statusNovo}</span>
          </div>
          ${item.motivo ? `<div class="historico-motivo">💭 ${item.motivo}</div>` : ''}
        </div>
      `;
    });
  }

  html += `
    </div>

    <!-- AÇÕES -->
    <div class="acoes-ficha">
      <button class="btn-acao-ficha btn-imprimir" onclick="imprimirFicha()">🖨️ Imprimir Ficha</button>
      <button class="btn-acao-ficha btn-editar" onclick="abrirEditorAtivo(${ativo.id})">✏️ Editar</button>
    </div>
  `;

  document.getElementById('conteudo').innerHTML = html;
}

// 🔴 EXIBIR ERRO
function exibirErroFicha(mensagem) {
  document.getElementById('conteudo').innerHTML = `
    <div class="erro-ficha">
      <h3>❌ Erro</h3>
      <p>${mensagem}</p>
      <button class="btn-voltar" onclick="voltarParaAtivos()" style="margin-top: 10px;">← Voltar</button>
    </div>
  `;
}

// 🔴 VOLTAR PARA ATIVOS
function voltarParaAtivos() {
  window.location.href = '../pages/ativos.html';
}

// 🔴 ABRIR EDITOR DE ATIVO
function abrirEditorAtivo(id) {
  alert(`Editor do ativo ${id}\nFuncionalidade em desenvolvimento`);
}

// 🔴 IMPRIMIR FICHA
function imprimirFicha() {
  window.print();
}

// 🔴 FORMATAR DATA
function formatarData(dataString) {
  if (!dataString) return '';
  
  const data = new Date(dataString);
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();
  const horas = String(data.getHours()).padStart(2, '0');
  const minutos = String(data.getMinutes()).padStart(2, '0');

  return `${dia}/${mes}/${ano} às ${horas}:${minutos}`;
}

// 🔴 FORMATAR VALOR
function formatarValor(valor) {
  if (!valor) return '0,00';
  
  return parseFloat(valor).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}