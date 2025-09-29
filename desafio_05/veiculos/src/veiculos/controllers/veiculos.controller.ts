import { Controller, Get, Post, Body, Patch, Param, Delete, Put, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CreateVeiculoDto } from '../dto/create-veiculo.dto';
import { UpdateVeiculoDto } from '../dto/update-veiculo.dto';
import { Veiculo } from '../entities/veiculo.entity';
import { VeiculosResponseDto } from '../dto/veiculos-response.dto';
import { VeiculosService } from '../services/veiculos.service';
import { QueryFilters } from '../interfaces/filter.interface';
import { ParseIntPipe } from '../../common/pipes/parse-int.pipe';


@ApiTags('veículos')
@Controller('veiculos')
export class VeiculosController {
  
  constructor(
    private readonly veiculosService: VeiculosService,
  ) {}


  @Get()
  @ApiOperation({
    summary: 'Retorna todos os veículos com estatísticas',
    description: `
    **Este endpoint funciona de duas formas:**
    
    **1. GET /veiculos** - Retorna todos os veículos + estatísticas da base completa
    
    **2. GET /veiculos?marca={marca}&ano={ano}&cor={cor}** - Retorna veículos filtrados + estatísticas da base completa
    
    **Estatísticas incluídas:**
    - Quantidade de veículos não vendidos na base
    - Distribuição de veículos por década de fabricação
    - Distribuição de veículos por fabricante  
    - Carros registrados durante a última semana
    
    **Implementação SOLID:**
    - SRP: Controller apenas coordena HTTP
    - DIP: Depende de abstrações, não implementações
    - ISP: Interfaces segregadas por responsabilidade
    - OCP: Extensível sem modificar código existente
    `
  })
  @ApiQuery({ name: 'marca', required: false, description: 'Filtrar por marca' })
  @ApiQuery({ name: 'ano', required: false, type: Number, description: 'Filtrar por ano' })
  @ApiQuery({ name: 'cor', required: false, description: 'Filtrar por cor' })
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de veículos com estatísticas da base completa',
    type: VeiculosResponseDto
  })
  async findAllWithStatistics(
    @Query('marca') marca?: string,
    @Query('ano') ano?: string,
    @Query('cor') cor?: string,
  ): Promise<VeiculosResponseDto> {
    const queryFilters: QueryFilters = { marca, ano, cor };
    return await this.veiculosService.findAllWithStatistics(queryFilters);
  }

  
  @Post()
  @ApiOperation({ 
    summary: 'Adiciona um novo veículo',
    description: 'Cria um veículo aplicando todas as regras de negócio e validações'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Veículo criado com sucesso',
    type: Veiculo 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Dados inválidos ou regras de negócio violadas' 
  })
  async create(@Body() createVeiculoDto: CreateVeiculoDto): Promise<Veiculo> {
    return await this.veiculosService.create(createVeiculoDto);
  }

 
  @Get(':id')
  @ApiOperation({ 
    summary: 'Retorna os detalhes do veículo',
    description: 'Busca um veículo específico por ID com validações'
  })
  @ApiParam({ name: 'id', description: 'ID do veículo', type: 'number' })
  @ApiResponse({ 
    status: 200, 
    description: 'Detalhes do veículo encontrado',
    type: Veiculo
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Veículo não encontrado' 
  })
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Veiculo> {
    return await this.veiculosService.findOne(id);
  }

 
  @Put(':id')
  @ApiOperation({ 
    summary: 'Substitui os dados de um veículo',
    description: 'Substitui completamente um veículo mantendo ID e data de criação'
  })
  @ApiParam({ name: 'id', description: 'ID do veículo', type: 'number' })
  @ApiResponse({ 
    status: 200, 
    description: 'Veículo substituído com sucesso',
    type: Veiculo
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Veículo não encontrado' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Dados inválidos ou regras de negócio violadas' 
  })
  async replace(@Param('id', ParseIntPipe) id: number, @Body() createVeiculoDto: CreateVeiculoDto): Promise<Veiculo> {
    return await this.veiculosService.replace(id, createVeiculoDto);
  }

  
  @Patch(':id')
  @ApiOperation({ 
    summary: 'Atualiza campos específicos do veículo',
    description: 'Atualiza apenas os campos fornecidos aplicando validações'
  })
  @ApiParam({ name: 'id', description: 'ID do veículo', type: 'number' })
  @ApiResponse({ 
    status: 200, 
    description: 'Veículo atualizado com sucesso',
    type: Veiculo
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Veículo não encontrado' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Dados inválidos ou regras de negócio violadas' 
  })
  async update(@Param('id', ParseIntPipe) id: number, @Body() updateVeiculoDto: UpdateVeiculoDto): Promise<Veiculo> {
    return await this.veiculosService.update(id, updateVeiculoDto);
  }

 
  @Delete(':id')
  @ApiOperation({ 
    summary: 'Remove um veículo',
    description: 'Remove um veículo após validar regras de negócio'
  })
  @ApiParam({ name: 'id', description: 'ID do veículo', type: 'number' })
  @ApiResponse({ 
    status: 200, 
    description: 'Veículo removido com sucesso',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Veículo com ID 1 removido com sucesso' }
      }
    }
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Veículo não encontrado' 
  })
  async remove(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    return await this.veiculosService.remove(id);
  }
}
