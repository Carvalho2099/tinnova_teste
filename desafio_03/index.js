const readlineSync = require('readline-sync');

function calcularFatorial(n) {
    if (n === 0) {
        return 1;
    }
    return n * calcularFatorial(n - 1);
}

function main() {
    console.log('Calculadora de Fatorial\n');
    
    const numero = readlineSync.questionInt('Digite um número para calcular o fatorial: ');
    
    if (numero < 0) {
        console.log('Por favor, digite um número natural (maior ou igual a zero).');
        return;
    }
    
    const resultado = calcularFatorial(numero);
    console.log(`\nO fatorial de ${numero} é: ${resultado}`);
    
    let expressao = `${numero}! = `;
    if (numero === 0 || numero === 1) {
        expressao += `${resultado}`;
    } else {
        for (let i = numero; i >= 1; i--) {
            expressao += i;
            if (i > 1) expressao += ' × ';
        }
        expressao += ` = ${resultado}`;
    }
    console.log(expressao);
}

main();