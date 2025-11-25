const socket = io();

// Referências do DOM
const cpuValue = document.getElementById('cpuValue');
const memValue = document.getElementById('memValue');
const rpsValue = document.getElementById('rpsValue');
const respValue = document.getElementById('respValue');
const clientsCount = document.getElementById('clientsCount');
const alertsList = document.getElementById('alertsList');
const logsBox = document.getElementById('logs');

// Limites de alerta (podem ser configuráveis)
const THRESHOLDS = {
  cpu: 85,
  mem: 90,
  rps: 80,
  resp: 800
};

// Histórico simples de alertas
const recentAlerts = [];
function pushAlert(type, text) {
  const ts = new Date().toLocaleTimeString();
  const el = document.createElement('li');
  el.innerHTML = `<strong>[${ts}]</strong> ${text}`;
  if (type === 'error') el.style.borderLeft = '3px solid #ef4444';
  else if (type === 'warn') el.style.borderLeft = '3px solid #ffd27a';
  alertsList.prepend(el);
  // Manter histórico pequeno
  while (alertsList.children.length > 30) alertsList.removeChild(alertsList.lastChild);
}

// Processar logs
function pushLog(log) {
  const ts = new Date(log.ts).toLocaleTimeString();
  const el = document.createElement('div');
  el.className = log.level === 'error' ? 'log-error' : log.level === 'warn' ? 'log-warn' : 'log-info';
  el.textContent = `[${ts}] ${log.level.toUpperCase()} - ${log.message}`;
  logsBox.appendChild(el);
  // Scroll automático
  logsBox.scrollTop = logsBox.scrollHeight;
  // Limite de logs
  if (logsBox.children.length > 1000) logsBox.removeChild(logsBox.firstChild);
}

// Configuração dos gráficos
function createChart(ctx, label, color) {
  return new Chart(ctx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label,
        data: [],
        borderColor: color,
        backgroundColor: color + '33',
        fill: true,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      scales: { x: { display: false }, y: { beginAtZero: true } },
      plugins: { legend: { display: false } }
    }
  });
}

// Inicializar gráficos
const cpuChart = createChart(document.getElementById('cpuChart').getContext('2d'), 'CPU %', '#06b6d4');
const memChart = createChart(document.getElementById('memChart').getContext('2d'), 'Mem %', '#7c3aed');
const rpsChart = createChart(document.getElementById('rpsChart').getContext('2d'), 'RPS', '#10b981');
const respChart = createChart(document.getElementById('respChart').getContext('2d'), 'Resp ms', '#f59e0b');

function updateChart(chart, labels, data) {
  chart.data.labels = labels.map(t => new Date(t).toLocaleTimeString());
  chart.data.datasets[0].data = data;
  chart.update();
}

// Manipuladores de eventos Socket.io
socket.on('connect', () => {
  pushLog({ level: 'info', message: 'Conectado ao servidor de métricas', ts: Date.now() });
});

socket.on('clients', (d) => {
  clientsCount.textContent = d.count;
});

socket.on('log', (log) => {
  pushLog(log);
});

socket.on('metrics', (payload) => {
  const { current, history } = payload;
  if (!current) return;

  // Atualizar valores numéricos
  cpuValue.textContent = `${current.cpu}%`;
  memValue.textContent = `${current.mem}%`;
  rpsValue.textContent = `${current.rps}`;
  respValue.textContent = `${current.resp} ms`;

  // Atualizar gráficos
  if (history && history.ts) {
    updateChart(cpuChart, history.ts, history.cpu || []);
    updateChart(memChart, history.ts, history.mem || []);
    updateChart(rpsChart, history.ts, history.rps || []);
    updateChart(respChart, history.ts, history.resp || []);
  }

  // Verificar limites e emitir alertas
  if (current.cpu > THRESHOLDS.cpu) pushAlert('error', `CPU alto: ${current.cpu}% (> ${THRESHOLDS.cpu}%)`);
  if (current.mem > THRESHOLDS.mem) pushAlert('error', `Memória alta: ${current.mem}% (> ${THRESHOLDS.mem}%)`);
  if (current.rps > THRESHOLDS.rps) pushAlert('warn', `RPS elevado: ${current.rps} (> ${THRESHOLDS.rps})`);
  if (current.resp > THRESHOLDS.resp) pushAlert('warn', `Latência alta: ${current.resp} ms (> ${THRESHOLDS.resp} ms)`);
});

// Evento de desconexão
socket.on('disconnect', () => {
  pushLog({ level: 'warn', message: 'Desconectado do servidor', ts: Date.now() });
});
