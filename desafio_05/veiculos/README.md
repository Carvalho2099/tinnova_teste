# 🚗 API de Veículos - NestJS

Uma API RESTful completa para gerenciamento de veículos, construída com NestJS, TypeORM e SQLite, seguindo princípios SOLID e arquitetura empresarial.

##  **EXECUTAR O PROJETO**

**Para rodar o projeto imediatamente:**

```bash
# Clone o projeto
git clone <url-do-repositorio>
cd veiculos

# Execute com Docker (desenvolvimento - hot reload)
docker-compose -f docker-compose.dev.yml up --build -d

# OU Execute em produção
docker compose up --build -d

# 🎉 API rodando em http://localhost:3000
# 📚 Swagger em http://localhost:3000/api
```


---

## 🚀 **Tecnologias**

- **NestJS 11** - Framework Node.js progressivo
- **TypeScript** - Linguagem tipada
- **TypeORM** - ORM para TypeScript/JavaScript
- **SQLite** - Banco de dados leve e rápido
- **Swagger/OpenAPI** - Documentação automática da API
- **Jest** - Framework de testes (138 testes unitários + 52 testes integração)
- **Class-validator** - Validações robustas de entrada
- **Docker** - Containerização 

## ✨ **Funcionalidades**

### **🎯 CRUD Completo**
- ✅ **POST** `/veiculos` - Criar veículo
- ✅ **GET** `/veiculos` - Listar com filtros e estatísticas
- ✅ **GET** `/veiculos/:id` - Buscar específico
- ✅ **PUT** `/veiculos/:id` - Substituir completo
- ✅ **PATCH** `/veiculos/:id` - Atualizar parcial
- ✅ **DELETE** `/veiculos/:id` - Remover


---

## 🧪 **Testes**

### **Suite Completa de Testes**
- **138 Testes Unitários** (100% passando ✅)
- **52 Testes de Integração** (94.2% passando ⚠️ 49/52)
- **Total: 190 Testes** (98.8% success rate)

### **Executar Testes**
```bash
# Com Docker (RECOMENDADO - 100% containerizado)
docker-compose -f docker-compose.dev.yml exec veiculos-api-dev npm run test:all

# Testes unitários no Docker
docker-compose -f docker-compose.dev.yml exec veiculos-api-dev npm run test:unit

# Testes integração no Docker
docker-compose -f docker-compose.dev.yml exec veiculos-api-dev npm run test:integration

# OU localmente (se instalado)
npm run test:all
npm run test:unit
npm run test:integration

# Com coverage
npm run test:cov
```

---

## 📚 **Documentação da API**

### **Swagger UI**
- **URL:** http://localhost:3000/api
- **Especificação OpenAPI** completa
- **Try-it-out** funcional
- **Exemplos** de request/response

### **Endpoints Principais**

#### **Listar Veículos (com estatísticas)**
```http
GET /veiculos
GET /veiculos?marca=Honda&ano=2022&cor=Prata
```

#### **Criar Veículo**
```http
POST /veiculos
Content-Type: application/json

{
  "veiculo": "Civic",
  "marca": "Honda",
  "ano": 2022,
  "cor": "Prata",
  "descricao": "Sedan executivo",
  "vendido": false
}
```

#### **Buscar Específico**
```http
GET /veiculos/1
```

#### **Atualizar Completo**
```http
PUT /veiculos/1
Content-Type: application/json

{
  "veiculo": "Civic Turbo",
  "marca": "Honda",
  "ano": 2023,
  "cor": "Preto",
  "vendido": true
}
```

#### **Atualizar Parcial**
```http
PATCH /veiculos/1
Content-Type: application/json

{
  "vendido": true
}
```

#### **Deletar**
```http
DELETE /veiculos/1
```

---

## 🗄️ **Banco de Dados**

### **SQLite Configuration (100% Docker)**
- **Localização:** Volume Docker `sqlite_data_dev`
- **Auto-sync:** Tabelas criadas automaticamente no startup
- **Persistência:** Volume Docker garante dados permanentes
- **Migrations:** Configuradas para futuro uso
- **Backups:** `./scripts/docker-dev.sh backup`

### **Schema da Tabela**
```sql
CREATE TABLE veiculos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    veiculo VARCHAR(100) NOT NULL,
    marca VARCHAR(50) NOT NULL,
    ano INTEGER NOT NULL,
    cor VARCHAR(30) NOT NULL,
    descricao TEXT,
    vendido BOOLEAN DEFAULT 0,
    created DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🏗️ **Estrutura do Projeto**

```
src/
├── 📁 veiculos/                    # Módulo principal
│   ├── 📁 controllers/             # HTTP Controllers
│   ├── 📁 services/                # Business Logic
│   ├── 📁 repositories/            # Data Access Layer
│   ├── 📁 entities/                # TypeORM Entities  
│   ├── 📁 dto/                     # Data Transfer Objects
│   ├── 📁 interfaces/              # Contracts/Abstractions
│   └── 📁 validators/              # Custom Validators
├── 📄 app.module.ts                # Root Module
└── 📄 main.ts                      # Bootstrap
```


---

## 🔧 **Configurações**

### **Variáveis de Ambiente**
```bash
NODE_ENV=development                    # Ambiente (development/production/test)
PORT=3000                              # Porta da API
DATABASE_PATH=/app/data/database.sqlite # Caminho do banco (Docker interno)
```

### **Scripts Disponíveis**
```json
{
  "start": "nest start",
  "start:dev": "nest start --watch",
  "start:prod": "node dist/main",
  "build": "nest build",
  "test": "jest",
  "test:unit": "jest --selectProjects unit",
  "test:integration": "jest --selectProjects integration",
  "test:e2e": "jest --selectProjects e2e",
  "test:all": "npm run test:unit && npm run test:integration && npm run test:e2e",
  "test:cov": "jest --coverage",
  "test:watch": "jest --watch"
}
```

---


## 🔒 **Validações e Segurança**

### **Validações Implementadas**
```typescript
// Exemplo de DTO com validações
export class CreateVeiculoDto {
  @IsString()
  @ApiProperty({ example: 'Civic' })
  veiculo: string;

  @IsString()
  @IsMarcaValida() // Custom validator
  marca: string;

  @IsInt()
  @Min(1900)
  @Max(2030)
  ano: number;

  @IsOptional()
  @IsBoolean()
  vendido?: boolean = false;
}
```

### **Segurança**
- ✅ **Input validation** completa
- ✅ **Type safety** com TypeScript
- ✅ **SQL injection** prevenção (TypeORM)
- ✅ **CORS** configurado


---

