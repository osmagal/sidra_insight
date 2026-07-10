# 📊 Painel de Indicadores Sociais (IBGE SIDRA)

> Uma plataforma moderna e interativa para auditoria, visualização e análise em tempo real de indicadores socioeconômicos brasileiros diretamente da API oficial do IBGE SIDRA, com inteligência de cache híbrido e persistência em nuvem.

🔗 **Demonstração Online:** [sidra-insight.vercel.app](https://sidra-insight.vercel.app/)

---

## 🌟 Recursos Principais

- **📊 Visualização de Dados Dinâmica**: Gráficos cronológicos interativos construídos para exibir séries históricas nacionais e estaduais de forma fluida.
- **⚡ Integração em Tempo Real com o IBGE**: Conexão direta com a API oficial do SIDRA (Sistema IBGE de Recuperação Automática) para buscar os dados estatísticos mais recentes.
- **💾 Inteligência de Cache com Firebase**: Persistência inteligente usando o *Firebase Realtime Database* para mitigar gargalos de taxa de requisição (*rate limiting*) e indisponibilidades temporárias do servidor do IBGE.
- **🌱 Autossemeação Automática (Auto-seeding)**: Mecanismo integrado de resiliência que autosemeia dados de alta fidelidade no banco de dados quando novos indicadores são adicionados ou em cenários de contingência.
- **🇧🇷 Foco Territorial Nacional**: Painel lateral customizado com a bandeira do Brasil e identidade visual focada no desenvolvimento e auditoria das regiões do país.
- **🎨 Design Ultra-Polido**: Interface responsiva de alta definição, com paleta de cores balanceada, tipografia elegante e interações suaves guiadas por Tailwind CSS.

---

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React 18+ & Vite**: Inicialização rápida de módulos e reatividade fluida.
- **Tailwind CSS**: Estilização moderna baseada em utilitários de alta performance.
- **Lucide React**: Biblioteca de ícones vetoriais limpos e consistentes.
- **Recharts / D3**: Visualizações gráficas interativas e precisas.

### Backend
- **Express (Node.js)**: Servidor robusto atuando como proxy seguro para chamadas de API, garantindo segurança das credenciais e contornando políticas de CORS do navegador.
- **TypeScript**: Tipagem estática fim-a-fim entre cliente, servidor e banco de dados.

### Banco de Dados & Infraestrutura
- **Firebase Realtime Database**: Banco NoSQL em tempo real usado para cache inteligente de dados históricos e persistência de metadados de indicadores e estados brasileiros.

---

## ⚙️ Arquitetura do Sistema

```
┌────────────────────────────────────────────────────────┐
│                      FRONTEND (SPA)                    │
│          React + Vite + Tailwind CSS + Recharts        │
└──────────────────────────┬─────────────────────────────┘
                           │ API Requests
                           ▼
┌────────────────────────────────────────────────────────┐
│                    BACKEND (Express)                   │
│          TypeScript + Cache Manager Middleware         │
└───────┬────────────────────────────────────────┬───────┘
        │                                        │
        │ Firebase Cache Hit/Miss                │ Cache Miss / Fetch Real API
        ▼                                        ▼
┌───────────────────────┐                ┌───────────────────────┐
│       FIREBASE        │                │       IBGE API        │
│   Realtime Database   │                │     (SIDRA JSON)      │
└───────────────────────┘                └───────────────────────┘
```

---

## 🚀 Como Executar o Projeto Localmente

### Pré-requisitos
- **Node.js** (v18 ou superior recomendado)
- Gerenciador de pacotes **npm** ou **yarn**

### 1. Clonar o Repositório e Instalar Dependências
```bash
# Clone o repositório
git clone https://github.com/seu-usuario/nome-do-repositorio.git

# Acesse a pasta do projeto
cd nome-do-repositorio

# Instale as dependências
npm install
```

### 2. Configurar as Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto baseado no `.env.example`:
```env
# URL de implantação da aplicação
APP_URL="http://localhost:3000"

# Credenciais de Integração com o Firebase Realtime Database
FIREBASE_API_KEY="SUA_API_KEY_AQUI"
FIREBASE_AUTH_DOMAIN="seu-projeto.firebaseapp.com"
FIREBASE_DATABASE_URL="https://seu-projeto-default-rtdb.firebaseio.com"
FIREBASE_PROJECT_ID="seu-projeto"
FIREBASE_STORAGE_BUCKET="seu-projeto.firebasestorage.app"
FIREBASE_MESSAGING_SENDER_ID="seu-sender-id"
FIREBASE_APP_ID="seu-app-id"
FIREBASE_MEASUREMENT_ID="seu-measurement-id"
```

### 3. Iniciar em Modo de Desenvolvimento
O projeto roda tanto o servidor de API do Express quanto o Vite simultaneamente sob a mesma porta para uma experiência de desenvolvimento simplificada:
```bash
npm run dev
```
Acesse `http://localhost:3000` no seu navegador.

### 4. Compilar para Produção
```bash
# Executa o build do frontend e empacota o servidor Node.js com esbuild
npm run build

# Inicia o servidor em modo de produção
npm start
```

---

## 🤝 Créditos & Desenvolvimento

Este painel foi desenvolvido com máximo rigor estético e técnico para prover informações transparentes, de livre acesso e alta precisão.

✒️ **Desenvolvido por Oséias Magalhães**

---
<p align="center">
  🇧🇷 <i>Construído com orgulho para a análise do desenvolvimento e futuro do Brasil.</i>
</p>
