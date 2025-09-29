# Soma de Múltiplos de 3 ou 5

Este projeto implementa uma função que calcula a soma de todos os números que são múltiplos de 3 ou 5 até um determinado número.

## Requisitos

- Node.js instalado em sua máquina

## Estrutura do Projeto

```
desafio_04/
├── somaMultiplos.js  # Implementação principal
├── teste.js          # Arquivo de testes
├── package.json      # Configuração do projeto
└── README.md         # Este arquivo
```

## Como Executar

1. Clone o repositório ou baixe os arquivos
2. Navegue até a pasta do projeto
3. Execute um dos comandos abaixo:

### Executar o programa principal
```bash
npm start
```

### Executar os testes
```bash
npm test
```

## Exemplo de Uso

O programa inclui um exemplo que valida o caso de teste fornecido:
- Para números até 10, os múltiplos de 3 ou 5 são: 3, 5, 6 e 9
- A soma desses números é: 3 + 5 + 6 + 9 = 23

O arquivo de testes também inclui exemplos adicionais com outros números (20 e 50) para demonstrar o funcionamento da função com diferentes entradas.

## Validação

O programa automaticamente valida se o resultado está correto para o caso de teste fornecido (soma = 23 para números até 10) e exibe uma mensagem indicando o sucesso ou falha do teste.
