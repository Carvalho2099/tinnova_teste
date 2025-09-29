const Eleicao = require('./Eleicao');

const eleicao = new Eleicao(1000, 800, 150, 50);

console.log(`Percentual de votos válidos: ${eleicao.percentualVotosValidos().toFixed(2)}%`);
console.log(`Percentual de votos brancos: ${eleicao.percentualVotosBrancos().toFixed(2)}%`);
console.log(`Percentual de votos nulos: ${eleicao.percentualVotosNulos().toFixed(2)}%`);
