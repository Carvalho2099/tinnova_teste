class Eleicao {
    constructor(totalEleitores, votosValidos, votosBrancos, votosNulos) {
        this.totalEleitores = totalEleitores;
        this.votosValidos = votosValidos;
        this.votosBrancos = votosBrancos;
        this.votosNulos = votosNulos;
    }

    percentualVotosValidos() {
        return (this.votosValidos / this.totalEleitores) * 100;
    }

    percentualVotosBrancos() {
        return (this.votosBrancos / this.totalEleitores) * 100;
    }

    percentualVotosNulos() {
        return (this.votosNulos / this.totalEleitores) * 100;
    }
}

module.exports = Eleicao;
