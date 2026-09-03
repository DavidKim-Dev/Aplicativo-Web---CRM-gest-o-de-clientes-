# 📊 CRM — Gestão de Clientes

Sistema de CRM (Customer Relationship Management) full stack, com autenticação de usuários, cadastro de clientes, funil de vendas (pipeline), gestão de tarefas e dashboard com métricas de desempenho.

🔗 **Acesse o projeto:** [crm-portfolio-2.preview.emergentagent.com/login](https://crm-portfolio-2.preview.emergentagent.com/login)

## 📋 Sobre o projeto

Este CRM foi criado para centralizar o relacionamento com clientes em um único lugar: desde o cadastro inicial, passando pelo acompanhamento de oportunidades no funil de vendas, até o controle de tarefas de follow-up — com um dashboard que resume a saúde comercial do negócio.

O projeto foi **prototipado com o [Emergent](https://emergent.sh)**, uma plataforma que utiliza IA para acelerar a geração de aplicações full stack. A partir da estrutura gerada, o código-fonte foi extraído, estudado e está disponível neste repositório.

## ✨ Funcionalidades

- **Autenticação** — registro, login e logout, com sessão via JWT (access + refresh token)
- **Cadastro e listagem de clientes** — com status (ativo, inativo, lead), empresa, cargo e tags
- **Pipeline de vendas** — negócios organizados por estágio (lead, qualificado, proposta, negociação, ganho, perdido), com valor e probabilidade de fechamento
- **Gestão de tarefas** — criação, prioridade, prazo e status (pendente/concluída), vinculadas a clientes
- **Notas e interações** — registro de anotações, ligações, e-mails e reuniões por cliente
- **Dashboard** — total de clientes, valor em pipeline, valor ganho, taxa de conversão, receita dos últimos 6 meses e próximas tarefas

## 🛠️ Tecnologias utilizadas

**Backend**
- Python + **FastAPI**
- **MongoDB** (via Motor, driver assíncrono)
- Autenticação **JWT**, com cookies `httpOnly`/`secure`
- Hash de senhas com **bcrypt**
- Validação de dados com **Pydantic**

**Frontend**
- **React 19** + React Router
- **TanStack Query** — gerenciamento de dados assíncronos
- **React Hook Form** + **Zod** — formulários e validação
- **Recharts** — gráficos do dashboard
- **Tailwind CSS** + shadcn/ui — estilização e componentes

## 🔒 Segurança

- Senhas nunca são armazenadas em texto puro (hash com bcrypt)
- Autenticação via JWT com tokens de curta duração (access token) e renovação (refresh token)
- Cookies de sessão configurados como `httpOnly` e `secure`
- Isolamento de dados por usuário (`owner_id`) — cada conta enxerga apenas os próprios clientes, negócios e tarefas

## 🤖 Sobre o uso de IA no desenvolvimento

Esse projeto foi construído com o apoio do Emergent, uma ferramenta de geração de aplicações via IA — uma abordagem cada vez mais comum no desenvolvimento moderno para prototipagem rápida. O uso dessa ferramenta permitiu focar na definição das funcionalidades e no fluxo de uso do CRM, enquanto o código gerado foi revisado e estudado em detalhe (autenticação, modelagem de dados, estrutura de rotas e segurança), como forma de aprendizado prático de arquitetura full stack.

## 🚀 Como executar localmente

**Backend:**
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
uvicorn server:app --reload --port 8001
```

**Frontend:**
```bash
cd frontend
yarn install
cp .env.example .env
yarn start
```

> ⚠️ O arquivo `.env` real (com `JWT_SECRET` e credenciais) não é incluído por segurança — apenas o `.env.example`. Gere seu próprio segredo com:
> ```bash
> python -c "import secrets;print(secrets.token_hex(32))"
> ```

## 📌 Status do projeto

🚧 Em desenvolvimento — novas funcionalidades e melhorias estão sendo adicionadas gradualmente.

## 👤 Autor

**David Kim**
Desenvolvedor de Software Júnior, graduando em Análise e Desenvolvimento de Sistemas.

---

Feito com 💻 e ☕ por David Kim.
