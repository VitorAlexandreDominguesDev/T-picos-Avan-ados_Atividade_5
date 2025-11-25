# 📊 Dashboard de Observabilidade Simulado

Um sistema de observabilidade em tempo real que simula o monitoramento de métricas de servidores utilizando **Socket.io**, **Node.js** e **Express.js**. A aplicação permite que múltiplos usuários visualizem dados de desempenho atualizados instantaneamente através de gráficos dinâmicos, alertas automáticos e streaming de logs.

---

## 🎯 Objetivo

Desenvolver uma aplicação completa de monitoramento que demonstre a capacidade de transmitir e visualizar dados em tempo real para múltiplos usuários simultaneamente, aplicando conceitos avançados de comunicação bidirecional.

---

## ✨ Funcionalidades

### 1. **Geração de Métricas (Backend)**
- ✅ Utilização de CPU (%)
- ✅ Utilização de Memória RAM (%)
- ✅ Número de requisições por segundo (RPS)
- ✅ Tempo de resposta médio (ms)
- Métricas geradas automaticamente em intervalos regulares
- Valores simulados com variação realista (random walk)
- Histórico de 60 últimos pontos para visualização

### 2. **Visualização em Tempo Real (Frontend)**
- ✅ Gráficos dinâmicos com **Chart.js**
- ✅ Valores atuais destacados e legíveis
- ✅ Interface responsiva e otimizada
- ✅ Atualização automática sem necessidade de reload
- ✅ Suporte a múltiplos usuários simultâneos

### 3. **Sistema de Alertas**
- ✅ Limites (thresholds) configuráveis para cada métrica
- ✅ Alertas visuais com código de cores (red/warning)
- ✅ Notificações em tempo real na interface
- ✅ Histórico de alertas recentes com timestamps

### 4. **Streaming de Logs**
- ✅ Simulação de logs do sistema (INFO, WARN, ERROR)
- ✅ Exibição em tempo real
- ✅ Scroll automático para novos logs
- ✅ Diferenciação visual por tipo
- ✅ Limite de 1000 logs em memória

### 5. **Suporte a Múltiplos Usuários**
- ✅ Múltiplas conexões simultâneas via Socket.io
- ✅ Todos visualizam os mesmos dados em tempo real
- ✅ Indicador de usuários conectados no header
- ✅ Tratamento automático de conexão/desconexão

---

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js** - Ambiente de execução JavaScript
- **Express.js** - Framework web HTTP
- **Socket.io** - Comunicação em tempo real (WebSocket)

### Frontend
- **HTML5** - Estrutura semântica
- **CSS3** - Estilização com gradientes e animações
- **JavaScript (ES6)** - Lógica da aplicação
- **Chart.js** - Biblioteca de gráficos dinâmicos
- **Socket.io Client** - Cliente WebSocket

### Ferramentas
- **npm** - Gerenciador de dependências
- **Git** - Controle de versão

---

## 📁 Estrutura do Projeto

```
T-picos-Avan-ados_Atividade_5/
├── server.js                 # Servidor Node.js com Socket.io
├── package.json              # Dependências e configuração
├── .gitignore               # Arquivos ignorados pelo Git
├── README.md                # Este arquivo
└── public/
    ├── index.html           # Página principal (HTML)
    ├── client.js            # Lógica do cliente (JavaScript)
    └── styles.css           # Estilos da aplicação (CSS)
```

---

## 🚀 Como Executar

### 1. **Pré-requisitos**
- Node.js v14+ instalado
- npm v6+ instalado

### 2. **Instalação**

```bash
# Clone ou acesse o diretório do projeto
cd T-picos-Avan-ados_Atividade_5

# Instale as dependências
npm install
```

### 3. **Executar o Servidor**

```bash
# Modo desenvolvimento (start normal)
npm start

# Ou diretamente com Node.js
node server.js
```

### 4. **Acessar a Aplicação**

Abra o navegador e acesse:
```
http://localhost:3000
```

A aplicação começará a gerar métricas simuladas e o dashboard será atualizado em tempo real.

---

## ⚙️ Configuração

### Limites de Alerta (Thresholds)
Arquivo: `public/client.js`

```javascript
const THRESHOLDS = {
  cpu: 85,      // % - CPU amarela em vermelho acima de 85%
  mem: 90,      // % - Memória vermelha acima de 90%
  rps: 80,      // req/s - RPS amarelo acima de 80
  resp: 800     // ms - Latência amarela acima de 800ms
};
```

### Porta do Servidor
Arquivo: `server.js`

```javascript
const PORT = process.env.PORT || 3000;
```

Altere a porta via variável de ambiente:
```bash
PORT=8080 npm start
```

### Histórico de Métricas
Arquivo: `server.js`

```javascript
const HISTORY_POINTS = 60; // últimos 60 segundos de dados
```

---

## 📊 Métricas Monitoradas

| Métrica | Unidade | Range | Simulação |
|---------|---------|-------|-----------|
| CPU | % | 0-100 | Random walk (±8) |
| Memória | % | 0-100 | Random walk (±5) |
| Requisições/seg | req/s | 0-∞ | Random walk (±8) + bursts |
| Tempo Resposta | ms | 10-2000 | Random walk (±40) |

---

## 📡 Fluxo de Comunicação (Socket.io)

### Eventos do Servidor → Cliente

```javascript
// Métricas em tempo real (a cada 1 segundo)
socket.emit('metrics', {
  current: { cpu, mem, rps, resp, ts },
  history: { cpu: [], mem: [], rps: [], resp: [], ts: [] }
});

// Contagem de clientes conectados
socket.emit('clients', { count: clientsConnected });

// Logs simulados (intervalos aleatórios)
socket.emit('log', { level, message, ts });
```

### Ciclo de Vida da Conexão

```
[Cliente acessa http://localhost:3000]
         ↓
[Conecta via Socket.io]
         ↓
[Recebe métricas atuais + histórico]
         ↓
[Renderiza gráficos e valores]
         ↓
[Escuta eventos em tempo real]
         ↓
[Atualiza interface continuamente]
         ↓
[Desconecta ao fechar página]
```

---

## 🎨 Interface

### Layout Principal
- **Header**: Título e contador de usuários conectados
- **Seção de Métricas**: 4 cards com gráficos (CPU, Memória, RPS, Latência)
- **Alertas**: Lista de alertas recentes (até 30)
- **Logs**: Stream de logs do sistema (até 1000)
- **Footer**: Tecnologias utilizadas

### Design
- **Tema**: Dark mode com gradiente azul/preto
- **Cores**:
  - Accent: Ciano (#06b6d4)
  - Secundária: Púrpura (#7c3aed)
  - Destaque: Verde (#10b981)
  - Aviso: Âmbar (#f59e0b)
  - Erro: Vermelho (#ef4444)
- **Responsivo**: Adapta-se a diferentes tamanhos de tela

---

## 🔍 Exemplos de Uso

### Visualizar Múltiplos Dashboards
Abra várias abas em diferentes navegadores:
```
Aba 1: http://localhost:3000
Aba 2: http://localhost:3000
Aba 3: http://localhost:3000
```
Todos os dashboards receberão os mesmos dados em tempo real!

### Monitorar Picos de Latência
Os gráficos mostram o histórico dos últimos 60 segundos:
- CPU: Variações de carga do sistema
- Memória: Consumo de RAM simulado
- RPS: Bursts ocasionais de requisições
- Latência: Picos de tempo de resposta

### Reconhecer Alertas
Quando uma métrica ultrapassa o threshold:
- Um novo alerta aparece no topo da lista
- Cor vermelha para erros críticos (CPU, Memória)
- Cor âmbar para avisos (RPS, Latência)
- Timestamp automático do alerta

---

## 📝 Logs Simulados

A aplicação gera logs com 3 níveis:

**INFO** (80% - Azul)
```
GET /api/users 200
Scheduled job completed
Cache hit for key user:list
```

**WARN** (15% - Âmbar)
```
High latency detected for /api/orders
Memory usage increasing
Slow response from database
```

**ERROR** (5% - Vermelho)
```
Unhandled exception in worker
Database connection timeout
OutOfMemory warning triggered
```

---

## 🐛 Troubleshooting

### Porta já em uso
```bash
# Mude para outra porta
PORT=8080 npm start
```

### Módulos não encontrados
```bash
# Reinstale as dependências
rm -r node_modules
npm install
```

### Socket.io não conecta
- Verifique se o servidor está rodando
- Limpe o cache do navegador (Ctrl+Shift+Delete)
- Tente incógnito/private mode

---

## 📚 Referências

- [Node.js Documentation](https://nodejs.org/en/docs/)
- [Express.js Guide](https://expressjs.com/)
- [Socket.io Documentation](https://socket.io/docs/)
- [Chart.js Documentation](https://www.chartjs.org/docs/latest/)

---

## 👨‍💻 Autor

**Vitor Alexandre Domingues Dev**

---

## 📄 Licença

Projeto desenvolvido como atividade de Tópicos Avançados.

---

## ✅ Checklist de Requisitos Atendidos

- ✅ Geração contínua de métricas (CPU, Memória, RPS, Tempo de Resposta)
- ✅ Gráficos dinâmicos com Chart.js
- ✅ Valores atuais destacados
- ✅ Sistema de alertas com thresholds
- ✅ Notificações visuais de alertas
- ✅ Histórico de alertas recentes
- ✅ Streaming de logs em tempo real
- ✅ Diferenciação visual de tipos de logs
- ✅ Scroll automático de logs
- ✅ Suporte a múltiplos usuários
- ✅ Indicador de clientes conectados
- ✅ Comunicação bidirecional via Socket.io
- ✅ Backend em Node.js + Express.js
- ✅ Frontend responsivo (HTML, CSS, JavaScript)
- ✅ Código organizado e comentado
- ✅ .gitignore configurado
- ✅ README.md completo

---

**Última atualização**: Novembro de 2025
