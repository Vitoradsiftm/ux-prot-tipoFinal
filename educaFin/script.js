/* =========================================================
   EducaFin — Script principal
   -------------------------------------------------------
   Responsável por:
   • Navegação entre telas
   • Cadastro, listagem e remoção de gastos e rendas
   • Cálculo de saldo e alertas
   • Persistência via localStorage
   • Gráfico de categorias (Chart.js)
   • Mensagens de feedback (toast)
   ========================================================= */


/* ---------------------------------------------------------
   1) ESTADO DA APLICAÇÃO
   --------------------------------------------------------- */

// Chaves usadas no localStorage (agrupadas para fácil manutenção)
const CHAVES_STORAGE = {
  gastos: 'educafin_gastos',
  rendas: 'educafin_rendas',
  dividas: 'educafin_dividas',
  comprasCartao: 'educafin_cartao'
};

// Estado em memória — carrega do localStorage ao iniciar
let gastos = carregar(CHAVES_STORAGE.gastos);
let rendas = carregar(CHAVES_STORAGE.rendas);
let dividas = carregar(CHAVES_STORAGE.dividas);
let comprasCartao = carregar(CHAVES_STORAGE.comprasCartao);

// Mês atualmente selecionado na tela de cartão (Date object, dia 1)
let mesSelecionadoCartao = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

// Referência ao gráfico (para poder destruir e recriar)
let graficoCategorias = null;
let graficoJuros = null;

// Lista de dicas rápidas para mostrar na home
const dicasRapidas = [
  'Anote todos os seus gastos, até os pequenos. Eles somam muito no fim do mês!',
  'Antes de comprar algo, pergunte-se: eu preciso ou eu quero?',
  'Guarde um pouquinho todo mês, nem que seja R$ 10. Toda reserva começa pequena.',
  'Evite pagar só o mínimo do cartão — os juros são altíssimos!',
  'Faça uma lista antes de ir ao mercado e siga ela direitinho.',
  'Parcelar parece bom, mas no fim do mês as prestações se juntam.',
  'Compare preços antes de comprar. Uma pesquisa rápida pode economizar muito.'
];


/* ---------------------------------------------------------
   2) FUNÇÕES DE ARMAZENAMENTO (localStorage)
   --------------------------------------------------------- */

// Carrega uma lista do localStorage. Se não existir ou der erro, retorna [].
function carregar(chave) {
  try {
    const dado = localStorage.getItem(chave);
    return dado ? JSON.parse(dado) : [];
  } catch (erro) {
    console.warn('Erro ao ler localStorage:', erro);
    return [];
  }
}

// Salva uma lista no localStorage
function salvar(chave, lista) {
  localStorage.setItem(chave, JSON.stringify(lista));
}


/* ---------------------------------------------------------
   3) FORMATAÇÃO
   --------------------------------------------------------- */

// Formata um número como moeda brasileira (R$ 1.234,56)
function formatarDinheiro(valor) {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

// Formata uma data ISO como "12/03/2025"
function formatarData(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR');
}


/* ---------------------------------------------------------
   4) NAVEGAÇÃO ENTRE TELAS
   --------------------------------------------------------- */

// Troca qual <section class="tela"> está visível
function irPara(idTela) {
  // Remove a classe ativa de todas
  document.querySelectorAll('.tela').forEach(el => el.classList.remove('tela-ativa'));
  // Adiciona na desejada
  const destino = document.getElementById(idTela);
  if (destino) destino.classList.add('tela-ativa');

  // Atualiza o menu inferior
  document.querySelectorAll('.menu-inferior .menu-item').forEach(btn => {
    btn.classList.toggle('menu-ativo', btn.dataset.ir === idTela);
  });

  // Rola para o topo ao trocar de tela
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Atualizações automáticas conforme a tela que abriu
  if (idTela === 'tela-relatorio') renderizarRelatorio();
  if (idTela === 'tela-dividas')   renderizarDividas();
  if (idTela === 'tela-cartao')    renderizarCartao();
}

// Configura todos os elementos com [data-ir] para navegar
function configurarNavegacao() {
  document.querySelectorAll('[data-ir]').forEach(el => {
    el.addEventListener('click', () => irPara(el.dataset.ir));
  });
}


/* ---------------------------------------------------------
   5) FEEDBACK VISUAL (TOAST)
   --------------------------------------------------------- */

// Mostra uma mensagem rápida no topo
// tipo pode ser: 'sucesso', 'alerta', ou '' (neutro)
function mostrarToast(mensagem, tipo = 'sucesso') {
  const toast = document.getElementById('toast');
  toast.textContent = '';

  // Ícone conforme o tipo
  const icone = document.createElement('i');
  if (tipo === 'sucesso') icone.className = 'fa-solid fa-circle-check';
  else if (tipo === 'alerta') icone.className = 'fa-solid fa-triangle-exclamation';
  else icone.className = 'fa-solid fa-circle-info';
  toast.appendChild(icone);

  const span = document.createElement('span');
  span.textContent = mensagem;
  toast.appendChild(span);

  toast.className = 'toast aparecer';
  if (tipo === 'sucesso') toast.classList.add('toast-sucesso');
  if (tipo === 'alerta')  toast.classList.add('toast-alerta');

  // Esconde após 2.8s
  clearTimeout(mostrarToast._timer);
  mostrarToast._timer = setTimeout(() => {
    toast.classList.remove('aparecer');
  }, 2800);
}


/* ---------------------------------------------------------
   6) CÁLCULOS E RESUMO DA HOME
   --------------------------------------------------------- */

function calcularTotalGastos() {
  return gastos.reduce((soma, g) => soma + g.valor, 0);
}

function calcularTotalRendas() {
  return rendas.reduce((soma, r) => soma + r.valor, 0);
}

function calcularSaldo() {
  return calcularTotalRendas() - calcularTotalGastos();
}

// Atualiza os números exibidos na tela Home
function atualizarResumoHome() {
  const totalRenda = calcularTotalRendas();
  const totalGastos = calcularTotalGastos();
  const saldo = totalRenda - totalGastos;

  document.getElementById('total-renda').textContent  = formatarDinheiro(totalRenda);
  document.getElementById('total-gastos').textContent = formatarDinheiro(totalGastos);
  document.getElementById('saldo-valor').textContent  = formatarDinheiro(saldo);

  // Se o saldo for negativo, muda a cor do card e mostra aviso
  const cardSaldo = document.getElementById('card-saldo');
  const aviso = document.getElementById('aviso-gasto-excessivo');

  if (saldo < 0) {
    cardSaldo.classList.add('negativo');
    aviso.classList.remove('escondido');
  } else {
    cardSaldo.classList.remove('negativo');
    aviso.classList.add('escondido');
  }
}


/* ---------------------------------------------------------
   7) CADASTRO DE GASTOS
   --------------------------------------------------------- */

// Seleção de categoria (chips)
function configurarCategorias() {
  const botoes = document.querySelectorAll('#categorias-gasto .categoria');
  const campoOculto = document.getElementById('gasto-categoria');

  botoes.forEach(btn => {
    btn.addEventListener('click', () => {
      botoes.forEach(b => b.classList.remove('selecionada'));
      btn.classList.add('selecionada');
      campoOculto.value = btn.dataset.cat;
    });
  });
}

function configurarFormularioGasto() {
  const form = document.getElementById('form-gasto');

  form.addEventListener('submit', evento => {
    evento.preventDefault();

    const descricao = document.getElementById('gasto-descricao').value.trim();
    const valor = parseFloat(document.getElementById('gasto-valor').value);
    const categoria = document.getElementById('gasto-categoria').value;

    // Validação simples e amigável
    if (!descricao) {
      mostrarToast('Escreva o que você gastou', 'alerta');
      return;
    }
    if (isNaN(valor) || valor <= 0) {
      mostrarToast('Informe um valor válido', 'alerta');
      return;
    }
    if (!categoria) {
      mostrarToast('Escolha uma categoria', 'alerta');
      return;
    }

    // Adiciona o gasto
    gastos.push({
      id: Date.now(),
      descricao,
      valor,
      categoria,
      data: new Date().toISOString()
    });
    salvar(CHAVES_STORAGE.gastos, gastos);

    // Feedback ao usuário
    mostrarToast('Gasto adicionado com sucesso!', 'sucesso');
    form.reset();
    document.querySelectorAll('#categorias-gasto .categoria').forEach(b => b.classList.remove('selecionada'));

    // Atualiza a home e volta para ela
    atualizarResumoHome();
    verificarAlertaGastoExcessivo();
    irPara('tela-home');
  });
}


/* ---------------------------------------------------------
   8) CADASTRO DE RENDA
   --------------------------------------------------------- */

function configurarFormularioRenda() {
  const form = document.getElementById('form-renda');

  form.addEventListener('submit', evento => {
    evento.preventDefault();

    const descricao = document.getElementById('renda-descricao').value.trim();
    const valor = parseFloat(document.getElementById('renda-valor').value);

    if (!descricao) {
      mostrarToast('Descreva a origem do dinheiro', 'alerta');
      return;
    }
    if (isNaN(valor) || valor <= 0) {
      mostrarToast('Informe um valor válido', 'alerta');
      return;
    }

    rendas.push({
      id: Date.now(),
      descricao,
      valor,
      data: new Date().toISOString()
    });
    salvar(CHAVES_STORAGE.rendas, rendas);

    mostrarToast('Renda adicionada com sucesso!', 'sucesso');
    form.reset();

    atualizarResumoHome();
    verificarAlertaGastoExcessivo();
    irPara('tela-home');
  });
}


/* ---------------------------------------------------------
   9) ALERTA: GASTOS > RENDA
   --------------------------------------------------------- */

// Mostra um toast apenas quando acabou de ficar negativo
let estavaNegativo = false;
function verificarAlertaGastoExcessivo() {
  const saldo = calcularSaldo();
  const agoraNegativo = saldo < 0 && (calcularTotalRendas() > 0 || calcularTotalGastos() > 0);

  if (agoraNegativo && !estavaNegativo) {
    setTimeout(() => {
      mostrarToast('Atenção: você está gastando mais do que ganha!', 'alerta');
    }, 600);
  }
  estavaNegativo = agoraNegativo;
}


/* ---------------------------------------------------------
   10) RELATÓRIO
   --------------------------------------------------------- */

// Agrupa gastos por categoria, retornando { Alimentação: 150.00, ... }
function agruparPorCategoria() {
  const mapa = {};
  gastos.forEach(g => {
    mapa[g.categoria] = (mapa[g.categoria] || 0) + g.valor;
  });
  return mapa;
}

// Cores para cada categoria (harmoniosas com o resto do sistema)
const coresCategoria = {
  'Alimentação':  '#2D9B69',
  'Transporte':   '#3B7DD8',
  'Contas':       '#D64545',
  'Saúde':        '#E8843C',
  'Lazer':        '#A259D9',
  'Casa':         '#D9A03B',
  'Outros':       '#6B7280'
};

// Desenha (ou redesenha) o gráfico
function renderizarGrafico() {
  const canvas = document.getElementById('grafico-categorias');
  const vazio = document.getElementById('grafico-vazio');
  const agrupado = agruparPorCategoria();
  const categorias = Object.keys(agrupado);

  // Se não há gastos, mostra mensagem de vazio
  if (categorias.length === 0) {
    if (graficoCategorias) { graficoCategorias.destroy(); graficoCategorias = null; }
    canvas.style.display = 'none';
    vazio.classList.remove('escondido');
    return;
  }

  canvas.style.display = 'block';
  vazio.classList.add('escondido');

  const dados = {
    labels: categorias,
    datasets: [{
      data: categorias.map(cat => agrupado[cat]),
      backgroundColor: categorias.map(cat => coresCategoria[cat] || '#6B7280'),
      borderColor: '#FFFFFF',
      borderWidth: 3
    }]
  };

  const opcoes = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { family: 'Nunito', size: 13, weight: '600' },
          padding: 14,
          boxWidth: 14
        }
      },
      tooltip: {
        callbacks: {
          label: ctx => `${ctx.label}: ${formatarDinheiro(ctx.parsed)}`
        },
        bodyFont: { family: 'Nunito', size: 13 },
        padding: 10
      }
    }
  };

  // Destrói o gráfico anterior (se existir) antes de criar outro
  if (graficoCategorias) graficoCategorias.destroy();

  graficoCategorias = new Chart(canvas, {
    type: 'doughnut',
    data: dados,
    options: opcoes
  });
}

// Lista as categorias com barra de proporção
function renderizarListaCategorias() {
  const container = document.getElementById('lista-categorias');
  container.innerHTML = '';

  const agrupado = agruparPorCategoria();
  const totalGastos = calcularTotalGastos();
  const categorias = Object.keys(agrupado).sort((a, b) => agrupado[b] - agrupado[a]);

  if (categorias.length === 0) {
    container.innerHTML = '<p class="lista-vazia">Ainda não há gastos registrados.</p>';
    return;
  }

  categorias.forEach(cat => {
    const valor = agrupado[cat];
    const porcentagem = totalGastos > 0 ? (valor / totalGastos) * 100 : 0;
    const cor = coresCategoria[cat] || '#6B7280';

    const item = document.createElement('div');
    item.className = 'item-categoria';
    item.innerHTML = `
      <div class="item-categoria-linha">
        <span class="item-categoria-nome">
          <span style="width:12px;height:12px;border-radius:50%;background:${cor};display:inline-block"></span>
          ${cat}
        </span>
        <span class="item-categoria-valor">${formatarDinheiro(valor)}</span>
      </div>
      <div class="barra-fundo">
        <div class="barra-preenchimento" style="width:${porcentagem.toFixed(1)}%;background:${cor}"></div>
      </div>
      <div class="item-transacao-meta" style="margin-top:6px">${porcentagem.toFixed(1)}% do total</div>
    `;
    container.appendChild(item);
  });
}

// Lista todos os gastos
function renderizarListaGastos() {
  const container = document.getElementById('lista-gastos');
  container.innerHTML = '';

  if (gastos.length === 0) {
    container.innerHTML = '<p class="lista-vazia">Nenhum gasto cadastrado.</p>';
    return;
  }

  // Mostra do mais recente para o mais antigo
  const ordenados = [...gastos].sort((a, b) => b.id - a.id);

  ordenados.forEach(g => {
    const item = document.createElement('div');
    item.className = 'item-transacao';
    item.innerHTML = `
      <div class="item-transacao-info">
        <p class="item-transacao-desc">${escaparHTML(g.descricao)}</p>
        <p class="item-transacao-meta">${g.categoria} · ${formatarData(g.data)}</p>
      </div>
      <span class="item-transacao-valor valor-vermelho">- ${formatarDinheiro(g.valor)}</span>
      <button class="botao-remover" aria-label="Remover" data-id="${g.id}" data-tipo="gasto">
        <i class="fa-solid fa-trash"></i>
      </button>
    `;
    container.appendChild(item);
  });
}

// Lista todas as rendas
function renderizarListaRendas() {
  const container = document.getElementById('lista-rendas');
  container.innerHTML = '';

  if (rendas.length === 0) {
    container.innerHTML = '<p class="lista-vazia">Nenhuma renda cadastrada.</p>';
    return;
  }

  const ordenadas = [...rendas].sort((a, b) => b.id - a.id);

  ordenadas.forEach(r => {
    const item = document.createElement('div');
    item.className = 'item-transacao';
    item.innerHTML = `
      <div class="item-transacao-info">
        <p class="item-transacao-desc">${escaparHTML(r.descricao)}</p>
        <p class="item-transacao-meta">Renda · ${formatarData(r.data)}</p>
      </div>
      <span class="item-transacao-valor valor-verde">+ ${formatarDinheiro(r.valor)}</span>
      <button class="botao-remover" aria-label="Remover" data-id="${r.id}" data-tipo="renda">
        <i class="fa-solid fa-trash"></i>
      </button>
    `;
    container.appendChild(item);
  });
}

// Evita injeção de HTML ao inserir texto do usuário
function escaparHTML(texto) {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

// Renderiza a tela inteira de relatório
function renderizarRelatorio() {
  renderizarGrafico();
  renderizarListaCategorias();
  renderizarListaGastos();
  renderizarListaRendas();
}


/* ---------------------------------------------------------
   11) REMOVER ITENS
   --------------------------------------------------------- */

// Delegação: um listener só para qualquer botão de remover
function configurarRemocao() {
  document.addEventListener('click', evento => {
    const botao = evento.target.closest('.botao-remover');
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const tipo = botao.dataset.tipo;

    if (tipo === 'gasto') {
      gastos = gastos.filter(g => g.id !== id);
      salvar(CHAVES_STORAGE.gastos, gastos);
      mostrarToast('Gasto removido', 'sucesso');
    } else if (tipo === 'renda') {
      rendas = rendas.filter(r => r.id !== id);
      salvar(CHAVES_STORAGE.rendas, rendas);
      mostrarToast('Renda removida', 'sucesso');
    }

    atualizarResumoHome();
    renderizarRelatorio();
  });
}


/* ---------------------------------------------------------
   12) MODAL DE CONFIRMAÇÃO (zerar tudo)
   --------------------------------------------------------- */

function abrirModal() {
  document.getElementById('modal').classList.remove('escondido');
}

function fecharModal() {
  document.getElementById('modal').classList.add('escondido');
}

function configurarModal() {
  document.getElementById('botao-limpar').addEventListener('click', abrirModal);
  document.getElementById('modal-cancelar').addEventListener('click', fecharModal);

  document.getElementById('modal-confirmar').addEventListener('click', () => {
    gastos = [];
    rendas = [];
    dividas = [];
    comprasCartao = [];
    salvar(CHAVES_STORAGE.gastos, gastos);
    salvar(CHAVES_STORAGE.rendas, rendas);
    salvar(CHAVES_STORAGE.dividas, dividas);
    salvar(CHAVES_STORAGE.comprasCartao, comprasCartao);
    fecharModal();
    atualizarResumoHome();
    renderizarRelatorio();
    renderizarDividas();
    renderizarCartao();
    estavaNegativo = false;
    mostrarToast('Tudo zerado. Começando do zero!', 'sucesso');
    irPara('tela-home');
  });

  // Fecha clicando no fundo (fora do conteúdo)
  document.getElementById('modal').addEventListener('click', evento => {
    if (evento.target.id === 'modal') fecharModal();
  });
}


/* ---------------------------------------------------------
   13) SAUDAÇÃO E DICA ROTATIVA DA HOME
   --------------------------------------------------------- */

function definirSaudacao() {
  const hora = new Date().getHours();
  let saudacao = 'Olá!';
  if (hora < 12) saudacao = 'Bom dia! ☀️';
  else if (hora < 18) saudacao = 'Boa tarde! 🌤️';
  else saudacao = 'Boa noite! 🌙';
  document.getElementById('saudacao-texto').textContent = saudacao;
}

function definirDicaAleatoria() {
  const texto = dicasRapidas[Math.floor(Math.random() * dicasRapidas.length)];
  document.getElementById('dica-rapida-texto').textContent = texto;
}


/* =========================================================
   MÓDULO NOVO: CALCULADORA DE JUROS COMPOSTOS
   =========================================================
   Fórmula aplicada (mês a mês):
     saldo = saldo * (1 + taxa) + aporte_mensal
   Calcula o saldo de cada mês para poder plotar no gráfico.
   Modo "investir": mostra o bem (dinheiro rendendo).
   Modo "dívida":   mostra o mal (dívida crescendo).
   --------------------------------------------------------- */

let modoCalculadora = 'investir';

// Troca entre os modos Investir / Dívida
function configurarTabsCalculadora() {
  const tabs = document.querySelectorAll('#tabs-calc .tab');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('tab-ativa', 'tab-vermelha'));
      tab.classList.add('tab-ativa');

      modoCalculadora = tab.dataset.modo;

      if (modoCalculadora === 'divida') {
        tab.classList.add('tab-vermelha');
        document.getElementById('label-inicial').textContent = 'Valor que você deve hoje (R$)';
        document.getElementById('label-mensal').textContent  = 'Quanto paga por mês? (R$)';
        document.getElementById('label-resultado').textContent = 'Sua dívida vai ficar em:';
        document.getElementById('label-aportado').textContent = 'Total que você pagou';
        document.getElementById('label-juros').textContent = 'Juros pagos ao banco';
      } else {
        document.getElementById('label-inicial').textContent = 'Quanto você tem guardado hoje? (R$)';
        document.getElementById('label-mensal').textContent  = 'Quanto vai guardar por mês? (R$)';
        document.getElementById('label-resultado').textContent = 'Você terá no final:';
        document.getElementById('label-aportado').textContent = 'Total que você guardou';
        document.getElementById('label-juros').textContent = 'Juros ganhos';
      }

      // Se já tem resultado visível, recalcula automaticamente
      if (!document.getElementById('calc-resultado').classList.contains('escondido')) {
        calcularJuros();
      }
    });
  });
}

function configurarFormularioCalculadora() {
  document.getElementById('form-calc').addEventListener('submit', evento => {
    evento.preventDefault();
    calcularJuros();
  });
}

function calcularJuros() {
  const inicial = parseFloat(document.getElementById('calc-inicial').value) || 0;
  const mensal  = parseFloat(document.getElementById('calc-mensal').value) || 0;
  const taxa    = (parseFloat(document.getElementById('calc-taxa').value) || 0) / 100;
  const meses   = parseInt(document.getElementById('calc-meses').value) || 0;

  if (meses <= 0) {
    mostrarToast('Informe quantos meses quer simular', 'alerta');
    return;
  }
  if (inicial <= 0 && mensal <= 0) {
    mostrarToast('Preencha pelo menos o valor inicial ou o mensal', 'alerta');
    return;
  }

  // Calcula mês a mês e armazena para o gráfico
  let saldo = inicial;
  const historico = [saldo];
  const historicoAportado = [inicial];
  let totalAportado = inicial;

  for (let i = 1; i <= meses; i++) {
    // Modo dívida: o "aporte" é pagamento, que DIMINUI a dívida,
    // mas os juros continuam incidindo sobre o saldo devedor.
    if (modoCalculadora === 'divida') {
      saldo = saldo * (1 + taxa) - mensal;
      if (saldo < 0) saldo = 0;        // a dívida foi quitada
      totalAportado += mensal;
    } else {
      saldo = saldo * (1 + taxa) + mensal;
      totalAportado += mensal;
    }
    historico.push(saldo);
    historicoAportado.push(totalAportado);
  }

  // Exibe resultado
  document.getElementById('resultado-final').textContent = formatarDinheiro(Math.max(saldo, 0));

  if (modoCalculadora === 'divida') {
    // No modo dívida: "pago" = total que saiu do bolso
    // "juros pagos" = total pago - (dívida inicial - saldo restante)
    const pagoAoBanco = totalAportado;
    const principalAmortizado = inicial - saldo;
    const jurosPagos = Math.max(pagoAoBanco - principalAmortizado, 0);
    document.getElementById('resultado-aportado').textContent = formatarDinheiro(pagoAoBanco);
    document.getElementById('resultado-juros').textContent = formatarDinheiro(jurosPagos);
  } else {
    const jurosGanhos = saldo - totalAportado;
    document.getElementById('resultado-aportado').textContent = formatarDinheiro(totalAportado);
    document.getElementById('resultado-juros').textContent = formatarDinheiro(jurosGanhos);
  }

  // Aplica a cor certa no card
  const card = document.getElementById('card-resultado');
  card.classList.toggle('divida', modoCalculadora === 'divida');

  // Mostra explicação contextual
  const explicacao = document.getElementById('calc-explicacao');
  if (modoCalculadora === 'divida') {
    explicacao.className = 'dica-rapida';
    explicacao.style.background = 'var(--cor-vermelho-claro)';
    explicacao.style.borderLeftColor = 'var(--cor-vermelho)';
    explicacao.innerHTML = `
      <div class="dica-rapida-icone" style="background:var(--cor-vermelho)">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <div>
        <p class="dica-rapida-titulo" style="color:var(--cor-vermelho)">Viu o tamanho do susto?</p>
        <p class="dica-rapida-texto">Os juros comem o seu pagamento antes mesmo de abater a dívida. Por isso, quitar rápido ou negociar uma taxa menor faz toda a diferença.</p>
      </div>
    `;
  } else {
    explicacao.className = 'dica-rapida';
    explicacao.style.background = 'var(--cor-verde-claro)';
    explicacao.style.borderLeftColor = 'var(--cor-verde)';
    explicacao.innerHTML = `
      <div class="dica-rapida-icone" style="background:var(--cor-verde)">
        <i class="fa-solid fa-seedling"></i>
      </div>
      <div>
        <p class="dica-rapida-titulo" style="color:var(--cor-verde-escuro)">Isso é mágica dos juros compostos!</p>
        <p class="dica-rapida-texto">Quanto mais tempo seu dinheiro fica guardado, mais os juros geram juros. Começar cedo (mesmo com pouco) vale mais que começar tarde com muito.</p>
      </div>
    `;
  }

  // Mostra o bloco de resultado
  document.getElementById('calc-resultado').classList.remove('escondido');

  // Plota o gráfico
  desenharGraficoJuros(historico, historicoAportado);
}

function desenharGraficoJuros(historico, historicoAportado) {
  const canvas = document.getElementById('grafico-juros');
  if (graficoJuros) graficoJuros.destroy();

  const labels = historico.map((_, i) => `Mês ${i}`);
  const corPrincipal = modoCalculadora === 'divida' ? '#D64545' : '#2D9B69';
  const corPrincipalBG = modoCalculadora === 'divida' ? 'rgba(214,69,69,0.15)' : 'rgba(45,155,105,0.15)';

  graficoJuros = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: modoCalculadora === 'divida' ? 'Dívida restante' : 'Seu saldo',
          data: historico,
          borderColor: corPrincipal,
          backgroundColor: corPrincipalBG,
          fill: true,
          tension: 0.3,
          borderWidth: 3,
          pointRadius: 0,
          pointHoverRadius: 5
        },
        {
          label: modoCalculadora === 'divida' ? 'Total pago' : 'Total que você guardou',
          data: historicoAportado,
          borderColor: '#6B7280',
          borderDash: [6, 4],
          fill: false,
          tension: 0,
          borderWidth: 2,
          pointRadius: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { font: { family: 'Nunito', size: 12, weight: '600' }, padding: 10, boxWidth: 14 }
        },
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.dataset.label}: ${formatarDinheiro(ctx.parsed.y)}`
          },
          bodyFont: { family: 'Nunito', size: 12 }
        }
      },
      scales: {
        y: {
          ticks: {
            font: { family: 'Nunito', size: 11 },
            callback: v => 'R$ ' + v.toLocaleString('pt-BR', { maximumFractionDigits: 0 })
          }
        },
        x: {
          ticks: { font: { family: 'Nunito', size: 10 }, maxTicksLimit: 8 }
        }
      }
    }
  });
}


/* =========================================================
   MÓDULO NOVO: DÍVIDAS
   --------------------------------------------------------- */

let tipoDividaSelecionada = null;

function configurarCategoriasDivida() {
  const botoes = document.querySelectorAll('#categorias-divida .categoria');
  const campo = document.getElementById('divida-tipo');

  botoes.forEach(btn => {
    btn.addEventListener('click', () => {
      botoes.forEach(b => b.classList.remove('selecionada'));
      btn.classList.add('selecionada');
      campo.value = btn.dataset.cat;
      tipoDividaSelecionada = btn.dataset.cat;
    });
  });
}

function configurarFormularioDivida() {
  const form = document.getElementById('form-divida');
  const abrirBtn = document.getElementById('abrir-form-divida');
  const cancelarBtn = document.getElementById('cancelar-divida');

  abrirBtn.addEventListener('click', () => {
    form.classList.remove('escondido');
    abrirBtn.classList.add('escondido');
  });

  cancelarBtn.addEventListener('click', () => {
    form.classList.add('escondido');
    abrirBtn.classList.remove('escondido');
    form.reset();
    document.querySelectorAll('#categorias-divida .categoria').forEach(b => b.classList.remove('selecionada'));
  });

  form.addEventListener('submit', evento => {
    evento.preventDefault();

    const nome = document.getElementById('divida-nome').value.trim();
    const tipo = document.getElementById('divida-tipo').value;
    const valorTotal = parseFloat(document.getElementById('divida-total').value);
    const totalParcelas = parseInt(document.getElementById('divida-parcelas').value);
    const parcelasPagas = parseInt(document.getElementById('divida-pagas').value) || 0;

    if (!nome) return mostrarToast('Dê um nome à dívida', 'alerta');
    if (!tipo) return mostrarToast('Escolha o tipo', 'alerta');
    if (isNaN(valorTotal) || valorTotal <= 0) return mostrarToast('Informe um valor válido', 'alerta');
    if (isNaN(totalParcelas) || totalParcelas < 1) return mostrarToast('Informe o número de parcelas', 'alerta');
    if (parcelasPagas > totalParcelas) return mostrarToast('Parcelas pagas maior que o total!', 'alerta');

    dividas.push({
      id: Date.now(),
      nome,
      tipo,
      valorTotal,
      totalParcelas,
      parcelasPagas,
      valorParcela: valorTotal / totalParcelas,
      dataInicio: new Date().toISOString()
    });
    salvar(CHAVES_STORAGE.dividas, dividas);

    mostrarToast('Dívida cadastrada', 'sucesso');
    form.reset();
    document.querySelectorAll('#categorias-divida .categoria').forEach(b => b.classList.remove('selecionada'));
    form.classList.add('escondido');
    abrirBtn.classList.remove('escondido');

    renderizarDividas();
  });
}

// Calcula quanto ainda falta pagar de uma dívida
function restanteDivida(d) {
  return d.valorParcela * (d.totalParcelas - d.parcelasPagas);
}

function renderizarDividas() {
  const container = document.getElementById('lista-dividas');
  const totalEl = document.getElementById('total-divida');
  const extraEl = document.getElementById('total-divida-extra');

  container.innerHTML = '';

  // Soma total do restante de todas as dívidas
  const totalRestante = dividas.reduce((soma, d) => soma + restanteDivida(d), 0);
  totalEl.textContent = formatarDinheiro(totalRestante);

  const emAndamento = dividas.filter(d => d.parcelasPagas < d.totalParcelas).length;
  if (dividas.length === 0) {
    extraEl.textContent = 'Nenhuma dívida cadastrada 🎉';
  } else {
    extraEl.textContent = `${emAndamento} em andamento · ${dividas.length - emAndamento} quitada(s)`;
  }

  if (dividas.length === 0) {
    container.innerHTML = '<p class="lista-vazia">Nenhuma dívida cadastrada. Que bom!</p>';
    return;
  }

  // Ordena: dívidas ativas primeiro, quitadas depois
  const ordenadas = [...dividas].sort((a, b) => {
    const aAtiva = a.parcelasPagas < a.totalParcelas ? 0 : 1;
    const bAtiva = b.parcelasPagas < b.totalParcelas ? 0 : 1;
    return aAtiva - bAtiva;
  });

  ordenadas.forEach(d => {
    const quitada = d.parcelasPagas >= d.totalParcelas;
    const progresso = (d.parcelasPagas / d.totalParcelas) * 100;
    const restante = restanteDivida(d);

    const card = document.createElement('div');
    card.className = 'card-divida' + (quitada ? ' divida-quitada' : '');
    card.innerHTML = `
      <div class="card-divida-topo">
        <div>
          <p class="card-divida-nome">${escaparHTML(d.nome)}</p>
          <span class="chip-tipo ${quitada ? 'tag-quitada' : ''}">
            ${quitada ? '✓ Quitada' : escaparHTML(d.tipo)}
          </span>
        </div>
        <button class="botao-remover" data-id-divida="${d.id}" aria-label="Remover dívida">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>

      <div class="card-divida-info">
        <div>
          <p class="info-mini-label">Valor da parcela</p>
          <p class="info-mini-valor">${formatarDinheiro(d.valorParcela)}</p>
        </div>
        <div>
          <p class="info-mini-label">Ainda falta</p>
          <p class="info-mini-valor ${quitada ? 'verde' : 'vermelho'}">${formatarDinheiro(restante)}</p>
        </div>
      </div>

      <div class="progresso-divida">
        <div class="progresso-info">
          <span>${d.parcelasPagas} de ${d.totalParcelas} parcelas pagas</span>
          <span class="${quitada ? 'completo' : ''}">${progresso.toFixed(0)}%</span>
        </div>
        <div class="barra-progresso-fundo">
          <div class="barra-progresso-preenchimento" style="width:${progresso}%"></div>
        </div>
      </div>

      <div class="card-divida-acoes">
        <button class="botao-pagar-parcela" data-pagar="${d.id}" ${quitada ? 'disabled' : ''}>
          <i class="fa-solid fa-check"></i>
          ${quitada ? 'Tudo pago!' : 'Paguei uma parcela'}
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}

// Delegação para marcar parcela como paga e remover dívida
function configurarAcoesDividas() {
  document.addEventListener('click', evento => {
    // Pagar parcela
    const pagarBtn = evento.target.closest('[data-pagar]');
    if (pagarBtn) {
      const id = Number(pagarBtn.dataset.pagar);
      const divida = dividas.find(d => d.id === id);
      if (divida && divida.parcelasPagas < divida.totalParcelas) {
        divida.parcelasPagas++;
        salvar(CHAVES_STORAGE.dividas, dividas);
        if (divida.parcelasPagas === divida.totalParcelas) {
          mostrarToast('Parabéns! Dívida quitada! 🎉', 'sucesso');
        } else {
          mostrarToast('Parcela registrada!', 'sucesso');
        }
        renderizarDividas();
      }
      return;
    }

    // Remover dívida
    const removerBtn = evento.target.closest('[data-id-divida]');
    if (removerBtn) {
      const id = Number(removerBtn.dataset.idDivida);
      dividas = dividas.filter(d => d.id !== id);
      salvar(CHAVES_STORAGE.dividas, dividas);
      mostrarToast('Dívida removida', 'sucesso');
      renderizarDividas();
    }
  });
}


/* =========================================================
   MÓDULO NOVO: CARTÃO DE CRÉDITO (parcelas por mês)
   --------------------------------------------------------- */

function configurarFormularioCartao() {
  const form = document.getElementById('form-cartao');
  const abrirBtn = document.getElementById('abrir-form-cartao');
  const cancelarBtn = document.getElementById('cancelar-cartao');
  const preview = document.getElementById('cartao-preview-parcela');

  // Valor da parcela em tempo real (ajuda o usuário a ver antes de salvar)
  const atualizarPreview = () => {
    const valor = parseFloat(document.getElementById('cartao-valor').value) || 0;
    const n = parseInt(document.getElementById('cartao-parcelas').value) || 0;
    if (valor > 0 && n > 0) {
      preview.textContent = `Cada parcela: ${formatarDinheiro(valor / n)}`;
    } else {
      preview.textContent = '';
    }
  };
  document.getElementById('cartao-valor').addEventListener('input', atualizarPreview);
  document.getElementById('cartao-parcelas').addEventListener('input', atualizarPreview);

  abrirBtn.addEventListener('click', () => {
    form.classList.remove('escondido');
    abrirBtn.classList.add('escondido');
    // Preenche o mês atual por padrão
    const hoje = new Date();
    const mesStr = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`;
    document.getElementById('cartao-mes-inicio').value = mesStr;
  });

  cancelarBtn.addEventListener('click', () => {
    form.classList.add('escondido');
    abrirBtn.classList.remove('escondido');
    form.reset();
    preview.textContent = '';
  });

  form.addEventListener('submit', evento => {
    evento.preventDefault();

    const descricao = document.getElementById('cartao-descricao').value.trim();
    const valorTotal = parseFloat(document.getElementById('cartao-valor').value);
    const numParcelas = parseInt(document.getElementById('cartao-parcelas').value);
    const mesInicio = document.getElementById('cartao-mes-inicio').value;

    if (!descricao) return mostrarToast('Descreva a compra', 'alerta');
    if (isNaN(valorTotal) || valorTotal <= 0) return mostrarToast('Informe um valor válido', 'alerta');
    if (isNaN(numParcelas) || numParcelas < 1) return mostrarToast('Informe o número de parcelas', 'alerta');
    if (!mesInicio) return mostrarToast('Escolha o mês da primeira parcela', 'alerta');

    // Converte "YYYY-MM" em Date do dia 1 daquele mês
    const [ano, mes] = mesInicio.split('-').map(Number);
    const dataPrimeira = new Date(ano, mes - 1, 1).toISOString();

    comprasCartao.push({
      id: Date.now(),
      descricao,
      valorTotal,
      numParcelas,
      dataPrimeiraParcela: dataPrimeira,
      valorParcela: valorTotal / numParcelas
    });
    salvar(CHAVES_STORAGE.comprasCartao, comprasCartao);

    mostrarToast('Compra parcelada registrada', 'sucesso');
    form.reset();
    preview.textContent = '';
    form.classList.add('escondido');
    abrirBtn.classList.remove('escondido');

    renderizarCartao();
  });
}

// Dado uma compra e um mês (Date), retorna o número da parcela que cai naquele mês,
// ou null se não cai nenhuma
function parcelaNoMes(compra, ano, mes) {
  const inicio = new Date(compra.dataPrimeiraParcela);
  const anoInicio = inicio.getFullYear();
  const mesInicio = inicio.getMonth();
  // Quantos meses depois do início é o mês consultado
  const diff = (ano - anoInicio) * 12 + (mes - mesInicio);
  if (diff < 0) return null;
  if (diff >= compra.numParcelas) return null;
  return diff + 1;  // parcela 1, 2, 3...
}

// Navegação entre meses
function configurarNavegacaoMeses() {
  document.getElementById('mes-anterior').addEventListener('click', () => {
    mesSelecionadoCartao.setMonth(mesSelecionadoCartao.getMonth() - 1);
    renderizarCartao();
  });
  document.getElementById('mes-proximo').addEventListener('click', () => {
    mesSelecionadoCartao.setMonth(mesSelecionadoCartao.getMonth() + 1);
    renderizarCartao();
  });
}

// Remover compra parcelada
function configurarAcoesCartao() {
  document.addEventListener('click', evento => {
    const btn = evento.target.closest('[data-id-compra]');
    if (!btn) return;
    const id = Number(btn.dataset.idCompra);
    comprasCartao = comprasCartao.filter(c => c.id !== id);
    salvar(CHAVES_STORAGE.comprasCartao, comprasCartao);
    mostrarToast('Compra removida', 'sucesso');
    renderizarCartao();
  });
}

// Nome do mês em português (Janeiro, Fevereiro...)
function nomeMes(data) {
  return data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

function nomeMesCurto(data) {
  return data.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
}

function renderizarCartao() {
  // Atualiza o texto do mês atual
  document.getElementById('mes-texto').textContent = nomeMes(mesSelecionadoCartao);

  const ano = mesSelecionadoCartao.getFullYear();
  const mes = mesSelecionadoCartao.getMonth();

  // Coleta todas as parcelas que caem neste mês
  const parcelasMes = [];
  comprasCartao.forEach(compra => {
    const numParcela = parcelaNoMes(compra, ano, mes);
    if (numParcela !== null) {
      parcelasMes.push({
        compra,
        numParcela,
        valor: compra.valorParcela
      });
    }
  });

  // Total da fatura deste mês
  const totalMes = parcelasMes.reduce((s, p) => s + p.valor, 0);
  document.getElementById('fatura-total').textContent = formatarDinheiro(totalMes);
  document.getElementById('fatura-qtd').textContent =
    parcelasMes.length === 0 ? 'Nenhuma parcela neste mês' :
    parcelasMes.length === 1 ? '1 parcela' :
    `${parcelasMes.length} parcelas`;

  // Lista as parcelas do mês
  const listaMes = document.getElementById('lista-parcelas-mes');
  listaMes.innerHTML = '';

  if (parcelasMes.length === 0) {
    listaMes.innerHTML = '<p class="lista-vazia">Nenhuma parcela cai neste mês 🎉</p>';
  } else {
    parcelasMes.forEach(p => {
      const item = document.createElement('div');
      item.className = 'item-transacao';
      item.innerHTML = `
        <div class="item-parcela-info">
          <p class="item-transacao-desc">
            ${escaparHTML(p.compra.descricao)}
            <span class="chip-parcela">${p.numParcela}/${p.compra.numParcelas}</span>
          </p>
          <p class="item-transacao-meta">Total: ${formatarDinheiro(p.compra.valorTotal)}</p>
        </div>
        <span class="item-transacao-valor valor-vermelho">${formatarDinheiro(p.valor)}</span>
      `;
      listaMes.appendChild(item);
    });
  }

  // Previsão dos próximos 6 meses
  renderizarPrevisaoMeses();

  // Lista geral de compras
  renderizarListaComprasCartao();
}

function renderizarPrevisaoMeses() {
  const container = document.getElementById('previsao-meses');
  container.innerHTML = '';

  // Pega 6 meses: o atualmente visualizado e os 5 seguintes
  const meses = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(mesSelecionadoCartao.getFullYear(), mesSelecionadoCartao.getMonth() + i, 1);
    let totalMes = 0;
    comprasCartao.forEach(compra => {
      if (parcelaNoMes(compra, d.getFullYear(), d.getMonth()) !== null) {
        totalMes += compra.valorParcela;
      }
    });
    meses.push({ data: d, total: totalMes });
  }

  const max = Math.max(...meses.map(m => m.total), 1);

  meses.forEach((m, idx) => {
    const altura = (m.total / max) * 100;
    const div = document.createElement('div');
    div.className = 'previsao-mes' + (idx === 0 ? ' destaque' : '');
    div.innerHTML = `
      <div class="previsao-mes-barra">
        <div class="previsao-mes-preenchimento" style="height:${altura}%"></div>
      </div>
      <p class="previsao-mes-nome">${nomeMesCurto(m.data)}</p>
      <p class="previsao-mes-valor">${m.total > 0 ? 'R$ ' + m.total.toFixed(0) : '—'}</p>
    `;
    container.appendChild(div);
  });
}

function renderizarListaComprasCartao() {
  const container = document.getElementById('lista-compras-cartao');
  container.innerHTML = '';

  if (comprasCartao.length === 0) {
    container.innerHTML = '<p class="lista-vazia">Nenhuma compra parcelada cadastrada.</p>';
    return;
  }

  // Ordena por mais recente
  const ordenadas = [...comprasCartao].sort((a, b) => b.id - a.id);

  const hoje = new Date();
  ordenadas.forEach(c => {
    // Calcula quantas parcelas já foram pagas (até o mês anterior ao atual)
    const inicio = new Date(c.dataPrimeiraParcela);
    const diff = (hoje.getFullYear() - inicio.getFullYear()) * 12 + (hoje.getMonth() - inicio.getMonth());
    const pagas = Math.max(0, Math.min(diff, c.numParcelas));
    const restam = c.numParcelas - pagas;

    const item = document.createElement('div');
    item.className = 'item-transacao';
    item.innerHTML = `
      <div class="item-parcela-info">
        <p class="item-transacao-desc">${escaparHTML(c.descricao)}</p>
        <p class="item-transacao-meta">
          ${c.numParcelas}x de ${formatarDinheiro(c.valorParcela)} ·
          ${restam > 0 ? `Faltam ${restam} parcela${restam > 1 ? 's' : ''}` : 'Concluída'}
        </p>
      </div>
      <span class="item-transacao-valor valor-vermelho">${formatarDinheiro(c.valorTotal)}</span>
      <button class="botao-remover" data-id-compra="${c.id}" aria-label="Remover compra">
        <i class="fa-solid fa-trash"></i>
      </button>
    `;
    container.appendChild(item);
  });
}


/* ---------------------------------------------------------
   14) INICIALIZAÇÃO
   --------------------------------------------------------- */

function iniciar() {
  configurarNavegacao();
  configurarCategorias();
  configurarFormularioGasto();
  configurarFormularioRenda();
  configurarRemocao();
  configurarModal();

  // Novas funcionalidades
  configurarTabsCalculadora();
  configurarFormularioCalculadora();
  configurarCategoriasDivida();
  configurarFormularioDivida();
  configurarAcoesDividas();
  configurarFormularioCartao();
  configurarNavegacaoMeses();
  configurarAcoesCartao();

  definirSaudacao();
  definirDicaAleatoria();
  atualizarResumoHome();

  // Se já iniciar negativo (ex: retomando sessão), marca o estado
  estavaNegativo = calcularSaldo() < 0;
}

// Garante que o DOM esteja pronto antes de rodar
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciar);
} else {
  iniciar();
}
