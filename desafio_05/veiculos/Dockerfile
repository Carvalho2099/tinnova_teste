# Dockerfile para API de Veículos - NestJS
FROM node:18-alpine

# Definir diretório de trabalho
WORKDIR /app

# Instalar dependências do sistema necessárias para SQLite
RUN apk add --no-cache python3 make g++ sqlite

# Copiar package.json e package-lock.json
COPY package*.json ./

# Instalar dependências
RUN npm ci --only=production

# Copiar código fonte
COPY . .

# Construir a aplicação
RUN npm run build

# Criar diretório para banco de dados
RUN mkdir -p /app/data

# Exposição da porta
EXPOSE 3000

# Comando padrão para iniciar a aplicação
CMD ["npm", "run", "start:prod"]
