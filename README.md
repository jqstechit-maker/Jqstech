# Entrega Fácil - SaaS de Gestão de Entregas

Este é um sistema SaaS completo para gestão de entregas, motoristas e veículos, construído com uma arquitetura moderna e escalável.

## Stack de Tecnologia

- **Frontend**: React (Vite), TypeScript, TailwindCSS
- **Backend**: Node.js, Express, Prisma
- **Banco de Dados**: PostgreSQL
- **Autenticação**: JWT

## Funcionalidades

- **Painel Admin**: Dashboard com métricas, CRUD de Entregas, Motoristas e Veículos.
- **Painel Motorista**: Visualização de entregas, checklist, registro de KM e despesas.
- **Autenticação**: Cadastro de empresa, login por role (admin/motorista).
- **PWA**: A aplicação é instalável em dispositivos móveis.

## Como Rodar o Projeto

### 1. Pré-requisitos

- Node.js (v18+)
- Docker e Docker Compose
- Uma instância de PostgreSQL rodando

### 2. Configuração do Ambiente

1.  **Clone o repositório**

2.  **Crie o arquivo `.env`**:
    Copie o conteúdo de `.env.example` para um novo arquivo chamado `.env` e preencha as variáveis:

    - `DATABASE_URL`: A connection string para o seu banco de dados PostgreSQL.
      Exemplo: `postgresql://user:password@localhost:5432/entregas?schema=public`
    - `JWT_SECRET`: Uma chave secreta longa e aleatória para assinar os tokens JWT.

3.  **Instale as dependências**:
    ```bash
    npm install
    ```

### 3. Banco de Dados

1.  **Aplique as migrações do Prisma**:
    *Primeiro, você precisaria de um comando de migração, que não foi gerado neste ambiente.*
    *Em um projeto real, você rodaria: `npx prisma migrate dev`*

2.  **Popule o banco com dados iniciais**:
    ```bash
    npm run prisma:seed
    ```
    Isso criará planos, uma empresa de teste e um usuário admin (`admin@teste.com` / senha: `admin123`).

### 4. Rodando em Desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`.

## Deploy com Docker

1.  **Construa a imagem Docker**:
    ```bash
    docker build -t entrega-facil .
    ```

2.  **Rode o container**:
    Certifique-se de passar as variáveis de ambiente necessárias.
    ```bash
    docker run -p 3000:3000 --env-file .env -d --name entrega-facil-app entrega-facil
    ```

A aplicação estará rodando em produção no seu servidor.
