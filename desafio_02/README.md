# Implementação do Bubble Sort

Este projeto implementa o algoritmo de ordenação Bubble Sort em JavaScript/Node.js com uma visualização detalhada do processo de ordenação.

## Sobre o Algoritmo

O Bubble Sort é um algoritmo de ordenação simples que funciona comparando pares de elementos adjacentes e trocando-os se estiverem na ordem errada. O processo é repetido até que nenhuma troca seja necessária, indicando que o vetor está ordenado.

### Características do Algoritmo

- **Complexidade de tempo**: O(n²) no pior e médio caso
- **Complexidade de espaço**: O(1)
- **Estabilidade**: Estável (mantém a ordem relativa de elementos iguais)

## Funcionalidades

- Visualização passo a passo do processo de ordenação
- Indicação clara quando ocorrem trocas de elementos
- Marcação dos elementos sendo comparados usando parênteses
- Indicação dos elementos já ordenados após cada iteração
- Detecção automática quando o vetor está completamente ordenado

## Como Executar

1. Certifique-se de ter o Node.js instalado em seu sistema
2. Clone este repositório
3. Execute o programa:
   ```bash
   node index.js
   ```

## Exemplo de Saída

O programa mostra:
- O vetor original
- Cada iteração com suas comparações e trocas
- O estado do vetor após cada iteração
- Elementos já ordenados (à direita da barra vertical)
- Mensagem quando o vetor está completamente ordenado

Exemplo de visualização:
```
Vetor original: 5, 3, 2, 4, 7, 1, 0, 6

(5 3) 2 4 7 1 0 6  pegamos o próximo par
(3 5) 2 4 7 1 0 6  trocamos
```

## Estrutura do Código

O projeto contém dois arquivos principais:

- `index.js`: Implementação do algoritmo com visualização
- `README.md`: Documentação do projeto

## Funções Principais

- `bubbleSort(arr)`: Função principal que implementa o algoritmo de ordenação
- `printStep(arr, i, j, swapped)`: Função auxiliar para visualização do processo

