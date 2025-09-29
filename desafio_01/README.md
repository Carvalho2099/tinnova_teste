# Calculadora de Percentuais de Votação

Este projeto implementa uma calculadora de percentuais para uma eleição, calculando:
- Percentual de votos válidos em relação ao total de eleitores
- Percentual de votos brancos em relação ao total de eleitores
- Percentual de votos nulos em relação ao total de eleitores

## Estrutura do Projeto

- `Eleicao.js`: Classe principal que implementa os cálculos
- `testeEleicao.js`: Arquivo de teste que demonstra o uso da classe

## Pré-requisitos

- Node.js instalado em sua máquina

## Como Executar

1. Clone o repositório ou baixe os arquivos
2. Abra o terminal na pasta do projeto
3. Execute o teste com o comando:
```bash
node testeEleicao.js
```

## Exemplo de Uso

O teste atual usa os seguintes dados como exemplo:
- Total de eleitores: 1000
- Votos válidos: 800
- Votos brancos: 150
- Votos nulos: 50

A saída esperada será:
```
Percentual de votos válidos: 80.00%
Percentual de votos brancos: 15.00%
Percentual de votos nulos: 5.00%
```

## Como Usar em Seu Próprio Código

```javascript
const Eleicao = require('./Eleicao');

const eleicao = new Eleicao(
    totalEleitores,  // número total de eleitores
    votosValidos,    // número de votos válidos
    votosBrancos,    // número de votos brancos
    votosNulos       // número de votos nulos
);

// Calcular percentuais
const percentualValidos = eleicao.percentualVotosValidos();
const percentualBrancos = eleicao.percentualVotosBrancos();
const percentualNulos = eleicao.percentualVotosNulos();
```

