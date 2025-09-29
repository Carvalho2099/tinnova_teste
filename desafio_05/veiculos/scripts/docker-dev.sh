#!/bin/bash

# Script para desenvolvimento com Docker
echo "🚀 Iniciando ambiente de desenvolvimento com Docker..."

# Função para mostrar ajuda
show_help() {
    echo "Uso: ./scripts/docker-dev.sh [COMMAND]"
    echo ""
    echo "Comandos disponíveis:"
    echo "  start      - Inicia a aplicação em modo desenvolvimento"
    echo "  stop       - Para todos os containers"
    echo "  restart    - Reinicia a aplicação"
    echo "  logs       - Mostra logs da aplicação"
    echo "  test       - Executa testes no container"
    echo "  shell      - Abre shell no container da aplicação"
    echo "  build      - Reconstrói as imagens Docker"
    echo "  backup     - Faz backup do banco de dados"
    echo "  restore    - Restaura backup do banco (uso: restore <arquivo>)"
    echo "  clean      - Remove containers, imagens e volumes"
    echo "  clean-data - Remove TODOS os dados do banco (CUIDADO!)"
    echo "  help       - Mostra esta ajuda"
}

# Verificar se Docker está instalado
check_docker() {
    if ! command -v docker &> /dev/null; then
        echo "❌ Docker não está instalado. Por favor, instale o Docker primeiro."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        echo "❌ Docker Compose não está instalado. Por favor, instale o Docker Compose primeiro."
        exit 1
    fi
}

# Comando principal
case $1 in
    "start"|"")
        check_docker
        echo "🔨 Construindo e iniciando containers..."
        docker-compose -f docker-compose.dev.yml up --build -d
        echo "✅ Aplicação iniciada! Acesse: http://localhost:3000"
        echo "📚 Swagger: http://localhost:3000/api"
        echo "🔍 Para ver logs: ./scripts/docker-dev.sh logs"
        ;;
        
    "stop")
        echo "🛑 Parando containers..."
        docker-compose -f docker-compose.dev.yml down
        echo "✅ Containers parados!"
        ;;
        
    "restart")
        echo "🔄 Reiniciando aplicação..."
        docker-compose -f docker-compose.dev.yml restart veiculos-api-dev
        echo "✅ Aplicação reiniciada!"
        ;;
        
    "logs")
        echo "📋 Mostrando logs da aplicação..."
        docker-compose -f docker-compose.dev.yml logs -f veiculos-api-dev
        ;;
        
    "test")
        check_docker
        echo "🧪 Executando testes..."
        docker-compose -f docker-compose.dev.yml --profile testing up --build veiculos-tests
        ;;
        
    "shell")
        echo "🐚 Abrindo shell no container..."
        docker-compose -f docker-compose.dev.yml exec veiculos-api-dev sh
        ;;
        
    "build")
        echo "🔨 Reconstruindo imagens..."
        docker-compose -f docker-compose.dev.yml build --no-cache
        echo "✅ Imagens reconstruídas!"
        ;;
        
    "backup")
        echo "💾 Fazendo backup do banco de dados..."
        TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
        mkdir -p ./backups
        docker run --rm -v veiculos_sqlite_data_dev:/source -v $(pwd)/backups:/backup alpine tar czf /backup/database_backup_dev_$TIMESTAMP.tar.gz -C /source .
        echo "✅ Backup criado: ./backups/database_backup_dev_$TIMESTAMP.tar.gz"
        ;;
        
    "restore")
        if [ -z "$2" ]; then
            echo "❌ Por favor, especifique o arquivo de backup: ./scripts/docker-dev.sh restore <backup_file>"
            exit 1
        fi
        echo "🔄 Restaurando backup do banco de dados..."
        docker run --rm -v veiculos_sqlite_data_dev:/target -v $(pwd)/backups:/backup alpine tar xzf /backup/$2 -C /target
        echo "✅ Backup restaurado!"
        ;;
        
    "clean")
        echo "🧹 Limpando containers, imagens e volumes..."
        docker-compose -f docker-compose.dev.yml down -v --rmi all
        docker system prune -f
        echo "✅ Limpeza concluída!"
        ;;
        
    "clean-data")
        echo "⚠️  Removendo TODOS os dados do banco de desenvolvimento..."
        read -p "Tem certeza? (y/N): " confirm
        if [ "$confirm" = "y" ] || [ "$confirm" = "Y" ]; then
            docker-compose -f docker-compose.dev.yml down
            docker volume rm veiculos_sqlite_data_dev 2>/dev/null || echo "Volume não existe"
            echo "✅ Dados removidos!"
        else
            echo "❌ Operação cancelada"
        fi
        ;;
        
    "help"|"-h"|"--help")
        show_help
        ;;
        
    *)
        echo "❌ Comando inválido: $1"
        echo ""
        show_help
        exit 1
        ;;
esac
