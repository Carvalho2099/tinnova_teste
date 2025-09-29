function somaMultiplos(numero) {
    let soma = 0;
    
    for (let i = 1; i < numero; i++) {
        if (i % 3 === 0 || i % 5 === 0) {
            soma += i;
        }
    }
    
    return soma;
}

console.log('Soma dos múltiplos de 3 ou 5 até 10:', somaMultiplos(10));

module.exports = somaMultiplos;