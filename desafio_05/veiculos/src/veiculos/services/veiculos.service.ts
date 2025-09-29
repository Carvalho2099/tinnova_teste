import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { CreateVeiculoDto } from '../dto/create-veiculo.dto';
import { UpdateVeiculoDto } from '../dto/update-veiculo.dto';
import { Veiculo } from '../entities/veiculo.entity';
import { VeiculosResponseDto } from '../dto/veiculos-response.dto';
import { IVeiculosRepository } from '../interfaces/repository.interface';
import { IStatisticsService } from '../interfaces/statistics.interface';
import { IFilterService, VehicleFilters, QueryFilters } from '../interfaces/filter.interface';

@Injectable()
export class VeiculosService {
  
  constructor(
    @Inject('IVeiculosRepository') private readonly repository: IVeiculosRepository,
    @Inject('IStatisticsService') private readonly statisticsService: IStatisticsService,
    @Inject('IFilterService') private readonly filterService: IFilterService,
  ) {}

  async create(createVeiculoDto: CreateVeiculoDto): Promise<Veiculo> {
    this.validateVehicleData(createVeiculoDto);
    
    return await this.repository.create(createVeiculoDto);
  }

  async findAll(filters?: VehicleFilters): Promise<Veiculo[]> {
    if (!filters || !filters.hasFilters()) {
      return await this.repository.findAll();
    }

    const whereCondition = this.filterService.buildWhereCondition(filters);
    return await this.repository.findAll(whereCondition);
  }

  async findOne(id: number): Promise<Veiculo> {
    const veiculo = await this.repository.findById(id);
    
    if (!veiculo) {
      throw new NotFoundException(`Veículo com ID ${id} não encontrado`);
    }
    
    return veiculo;
  }

  async update(id: number, updateVeiculoDto: UpdateVeiculoDto): Promise<Veiculo> {
    const veiculo = await this.findOne(id);
    
    this.validateUpdateData(updateVeiculoDto);
    
    Object.assign(veiculo, updateVeiculoDto);
    
    return await this.repository.update(veiculo);
  }

  async replace(id: number, createVeiculoDto: CreateVeiculoDto): Promise<Veiculo> {
    const veiculo = await this.findOne(id);
    const originalCreated = veiculo.created;
    
    this.validateVehicleData(createVeiculoDto);
    
    Object.assign(veiculo, {
      ...createVeiculoDto,
      id,
      vendido: createVeiculoDto.vendido ?? false,
      created: originalCreated,
    });
    
    return await this.repository.update(veiculo);
  }

  async remove(id: number): Promise<{ message: string }> {
    const veiculo = await this.findOne(id);
    
    await this.repository.remove(veiculo);
    
    return { message: `Veículo com ID ${id} removido com sucesso` };
  }

  async findAllWithStatistics(queryFilters?: QueryFilters): Promise<VeiculosResponseDto> {
    const filters = queryFilters 
      ? this.filterService.parseQueryFilters(queryFilters)
      : VehicleFilters.empty();

    const veiculos = await this.findAll(filters);
    
    const allVeiculos = await this.repository.findAll();
    
    const vehicleStats = this.statisticsService.calculateVehicleStatistics(allVeiculos);
    const recentRegistrations = this.statisticsService.getRecentRegistrations(allVeiculos, 7);
    
    return {
      data: veiculos,
      statistics: {
        total: vehicleStats.total,
        naoVendidos: vehicleStats.naoVendidos,
        distribuicaoPorDecada: vehicleStats.distribuicaoPorDecada,
        distribuicaoPorFabricante: vehicleStats.distribuicaoPorFabricante,
        ultimosRegistros: recentRegistrations,
      },
      meta: {
        totalPages: 1,
        currentPage: 1,
        itemsPerPage: veiculos.length,
        generatedAt: new Date().toISOString(),
      },
    };
  }

  private validateVehicleData(data: CreateVeiculoDto): void {
    if (data.ano < 1900 || data.ano > new Date().getFullYear() + 1) {
      throw new Error('Ano do veículo deve estar entre 1900 e o próximo ano');
    }
    
    if (!data.veiculo?.trim()) {
      throw new Error('Nome do veículo é obrigatório');
    }
    
    if (!data.marca?.trim()) {
      throw new Error('Marca do veículo é obrigatória');
    }
  }

  private validateUpdateData(data: UpdateVeiculoDto): void {
    if (data.ano && (data.ano < 1900 || data.ano > new Date().getFullYear() + 1)) {
      throw new Error('Ano do veículo deve estar entre 1900 e o próximo ano');
    }
  }

}
