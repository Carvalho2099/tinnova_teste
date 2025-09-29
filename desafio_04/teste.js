const somaMultiplos = require('./somaMultiplos');

const resultado = somaMultiplos(10);
console.log('Resultado para números até 10:', resultado);

if (resultado === 23) {
    console.log('✅ O resultado está correto! A soma dos múltiplos de 3 ou 5 até 10 é 23');
} else {
    console.log('❌ O resultado está incorreto!');
    console.log('Números múltiplos de 3 ou 5 menores que 10 são: 3, 5, 6, 9');
    console.log('A soma deveria ser: 3 + 5 + 6 + 9 = 23');
}

console.log('\nOutros exemplos:');
console.log('Soma dos múltiplos até 20:', somaMultiplos(20));
console.log('Soma dos múltiplos até 50:', somaMultiplos(50));