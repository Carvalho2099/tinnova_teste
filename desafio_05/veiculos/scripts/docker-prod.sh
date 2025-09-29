#!/bin/bash

# Script para produção com Docker
echo "🚀 Gerenciamento do ambiente de produção com Docker..."

# Função para mostrar ajuda
show_help() {
    echo "Uso: ./scripts/docker-prod.sh [COMMAND]"
    echo ""
    echo "Comandos disponíveis:"
    echo "  start      - Inicia aplicação em modo produção"
    echo "  start-full - Inicia aplicação + Nginx"
    echo "  stop       - Para todos os containers"
    echo "  restart    - Reinicia a aplicação"
    echo "  logs       - Mostra logs da aplicação"
    echo "  status     - Mostra status dos containers"
    echo "  health     - Verifica saúde da aplicação"
    echo "  build      - Reconstrói as imagens Docker"
    echo "  deploy     - Deploy completo (build + start)"
    echo "  clean      - Remove containers e imagens antigas"
    echo "  backup     - Faz backup do banco de dados"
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

# Verificar saúde da aplicação
health_check() {
    echo "🔍 Verificando saúde da aplicação..."
    if curl -f http://localhost:3000/api > /dev/null 2>&1; then
        echo "✅ Aplicação está saudável!"
        return 0
    else
        echo "❌ Aplicação não está respondendo!"
        return 1
    fi
}

# Fazer backup do banco de dados
backup_database() {
    echo "💾 Fazendo backup do banco de dados..."
    BACKUP_DIR="./backups"
    mkdir -p $BACKUP_DIR
    
    TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
    BACKUP_FILE="database_backup_prod_$TIMESTAMP.tar.gz"
    
    docker run --rm -v veiculos_sqlite_data_prod:/source -v $(pwd)/backups:/backup alpine tar czf /backup/$BACKUP_FILE -C /source .
    echo "✅ Backup criado: $BACKUP_DIR/$BACKUP_FILE"
}

# Comando principal
case $1 in
    "start"|"")
        check_docker
        echo "🔨 Iniciando aplicação em modo produção..."
        docker-compose up --build -d veiculos-api
        sleep 5
        health_check
        echo "✅ Aplicação produção iniciada! Acesse: http://localhost:3000"
        echo "📚 Swagger: http://localhost:3000/api"
        ;;
        
    "start-full")
        check_docker
        echo "🔨 Iniciando aplicação + Nginx..."
        docker-compose --profile production up --build -d
        sleep 10
        if curl -f http://localhost:80 > /dev/null 2>&1; then
            echo "✅ Aplicação completa iniciada!"
            echo "🌐 API via Nginx: http://localhost:80"
            echo "📚 Swagger via Nginx: http://localhost:80/api"
            echo "🔗 API direta: http://localhost:3000"
        else
            echo "❌ Erro ao iniciar o stack completo!"
        fi
        ;;
        
    "stop")
        echo "🛑 Parando containers de produção..."
        docker-compose down
        echo "✅ Containers parados!"
        ;;
        
    "restart")
        echo "🔄 Reiniciando aplicação de produção..."
        docker-compose restart veiculos-api
        sleep 5
        health_check
        echo "✅ Aplicação reiniciada!"
        ;;
        
    "logs")
        echo "📋 Mostrando logs da aplicação..."
        docker-compose logs -f veiculos-api
        ;;
        
    "status")
        echo "📊 Status dos containers:"
        docker-compose ps
        echo ""
        echo "📈 Uso de recursos:"
        docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}"
        ;;
        
    "health")
        health_check
        ;;
        
    "build")
        echo "🔨 Reconstruindo imagens de produção..."
        docker-compose build --no-cache
        echo "✅ Imagens reconstruídas!"
        ;;
        
    "deploy")
        check_docker
        echo "🚀 Iniciando deploy completo..."
        backup_database
        docker-compose down
        docker-compose build --no-cache
        docker-compose up -d veiculos-api
        sleep 10
        if health_check; then
            echo "✅ Deploy concluído com sucesso!"
        else
            echo "❌ Deploy falhou! Verificar logs."
            exit 1
        fi
        ;;
        
    "clean")
        echo "🧹 Limpando containers e imagens antigas..."
        docker-compose down
        docker image prune -f
        docker container prune -f
        echo "✅ Limpeza concluída!"
        ;;
        
    "backup")
        backup_database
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
