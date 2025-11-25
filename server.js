const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(__dirname + '/public'));

// Estado em memória
let clientsConnected = 0;

// Estado das métricas com janela histórica pequena
const HISTORY_POINTS = 60; // últimos 60 segundos
const metricsHistory = {
  cpu: [],
  mem: [],
  rps: [],
  resp: [],
  ts: []
};

// Valores iniciais realistas
let cpu = 20 + Math.random() * 20; // %
let mem = 30 + Math.random() * 30; // %
let rps = 10 + Math.random() * 20; // requisições/seg
let resp = 100 + Math.random() * 100; // ms

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

// Função auxiliar para random walk
function jitter(value, scale) {
  return value + (Math.random() - 0.5) * scale;
}

// Emitir métricas a cada segundo
setInterval(() => {
  
  cpu = clamp(jitter(cpu, 8), 0, 100);
  mem = clamp(jitter(mem, 5), 0, 100);
  
  rps = Math.max(0, Math.round(jitter(rps, 8) + (Math.random() < 0.05 ? 30 * Math.random() : 0)));
  resp = clamp(jitter(resp, 40), 10, 2000);

  const point = {
    cpu: Math.round(cpu * 10) / 10,
    mem: Math.round(mem * 10) / 10,
    rps: rps,
    resp: Math.round(resp),
    ts: Date.now()
  };

  // Adicionar ao histórico
  metricsHistory.cpu.push(point.cpu);
  metricsHistory.mem.push(point.mem);
  metricsHistory.rps.push(point.rps);
  metricsHistory.resp.push(point.resp);
  metricsHistory.ts.push(point.ts);
  // Remover dados antigos
  if (metricsHistory.ts.length > HISTORY_POINTS) {
    metricsHistory.cpu.shift();
    metricsHistory.mem.shift();
    metricsHistory.rps.shift();
    metricsHistory.resp.shift();
    metricsHistory.ts.shift();
  }

  // Transmitir para todos os clientes
  io.emit('metrics', {
    current: point,
    history: metricsHistory
  });
}, 1000);

// Simular logs
const LOG_LEVELS = ['info', 'warn', 'error'];
function randLog() {
  const levelRoll = Math.random();
  let level = 'info';
  if (levelRoll > 0.9) level = 'error';
  else if (levelRoll > 0.7) level = 'warn';

  const messages = {
    info: [
      'GET /api/users 200',
      'Scheduled job completed',
      'Cache hit for key user:list'
    ],
    warn: [
      'High latency detected for /api/orders',
      'Memory usage increasing',
      'Slow response from database'
    ],
    error: [
      'Unhandled exception in worker',
      'Database connection timeout',
      'OutOfMemory warning triggered'
    ]
  };

  const msgList = messages[level];
  const message = msgList[Math.floor(Math.random() * msgList.length)];

  const log = {
    level,
    message,
    ts: Date.now()
  };

  io.emit('log', log);
}

// Gerar logs em intervalos aleatórios
function scheduleLog() {
  randLog();
  setTimeout(scheduleLog, 400 + Math.random() * 1600);
}
scheduleLog();

// Rastrear conexões
io.on('connection', (socket) => {
  clientsConnected++;
  io.emit('clients', { count: clientsConnected });

  // Enviar histórico atual imediatamente
  socket.emit('metrics', {
    current: {
      cpu: cpu,
      mem: mem,
      rps: rps,
      resp: resp,
      ts: Date.now()
    },
    history: metricsHistory
  });

  socket.on('disconnect', () => {
    clientsConnected = Math.max(0, clientsConnected - 1);
    io.emit('clients', { count: clientsConnected });
  });
});

server.listen(PORT, () => {
  console.log(`Servidor rodando na porta http://localhost:${PORT}`);
});
