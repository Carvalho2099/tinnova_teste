function printStep(arr, i, j, swapped = false) {
    const step = arr.map((num, index) => {
        if (index === i) return `(${num}`;
        if (index === j) return `${num})`;
        return ` ${num} `;
    }).join(' ');
    
    console.log(step + (swapped ? ' trocamos' : ' pegamos o próximo par'));
}

function bubbleSort(arr) {
    const n = arr.length;
    let ordenados = 0;

    console.log('\nIniciando ordenação:');
    console.log('Vetor inicial:', arr.join(', '));

    for (let iteracao = 1; iteracao <= n - 1; iteracao++) {
        console.log(`\n${iteracao}ª iteração:`);
        let trocaFeita = false;

        for (let j = 0; j < n - ordenados - 1; j++) {
            printStep(arr, j, j + 1);

            if (arr[j] > arr[j + 1]) {
                const temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                trocaFeita = true;

                printStep(arr, j, j + 1, true);
            }
        }

        ordenados++;

        if (!trocaFeita) {
            console.log('\nVetor já está ordenado!');
            break;
        }

        console.log(`\nAo fim da ${iteracao}ª iteração:`, arr.join(', '));
        console.log(`[${arr.slice(0, n - ordenados).join(', ')}] | ${arr.slice(n - ordenados).join(', ')}`);
        console.log('(A parte à direita da barra vertical já está ordenada)');
    }

    return arr;
}

const vetor = [5, 3, 2, 4, 7, 1, 0, 6];

console.log('Vetor original:', vetor.join(', '));
bubbleSort([...vetor]);
