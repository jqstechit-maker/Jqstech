# Stage 1: Build
FROM node:18-alpine AS builder
WORKDIR /app

# Copiar arquivos de dependência
COPY package*.json ./

# Instalar dependências
RUN npm install

# Copiar o restante do código
COPY . .

# Gerar o cliente Prisma
RUN npx prisma generate

# Construir a aplicação frontend
RUN npm run build

# Stage 2: Production
FROM node:18-alpine
WORKDIR /app

# Copiar arquivos de dependência de produção
COPY package*.json ./
RUN npm install --omit=dev

# Copiar o código da aplicação e o schema do Prisma
COPY . .

# Copiar os artefatos de build do estágio anterior
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Expor a porta
EXPOSE 3000

# Comando para iniciar a aplicação
CMD ["npm", "run", "start"]
