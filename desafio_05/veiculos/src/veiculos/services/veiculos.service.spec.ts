import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { VeiculosService } from './veiculos.service';
import { IVeiculosRepository } from '../interfaces/repository.interface';
import { IStatisticsService } from '../interfaces/statistics.interface';
import { IFilterService, VehicleFilters } from '../interfaces/filter.interface';
import { CreateVeiculoDto } from '../dto/create-veiculo.dto';
import { UpdateVeiculoDto } from '../dto/update-veiculo.dto';
import { Veiculo } from '../entities/veiculo.entity';

describe('VeiculosService', () => {
  let service: VeiculosService;
  let repository: IVeiculosRepository;
  let statisticsService: IStatisticsService;
  let filterService: IFilterService;

  
  const mockVeiculo: Veiculo = {
    id: 1,
    veiculo: 'Civic',
    marca: 'Honda',
    ano: 2022,
    cor: 'Prata',
    descricao: 'Sedan executivo',
    vendido: false,
    created: new Date('2024-01-01'),
    updated: new Date('2024-01-01'),
  };

  const mockVeiculos: Veiculo[] = [
    mockVeiculo,
    {
      id: 2,
      veiculo: 'Corolla',
      marca: 'Toyota',
      ano: 2021,
      cor: 'Branco',
      descricao: 'Sedan confiável',
      vendido: true,
      created: new Date('2024-01-02'),
      updated: new Date('2024-01-02'),
    },
  ];

  const mockStatistics = {
    total: 2,
    naoVendidos: 1,
    distribuicaoPorDecada: { '2020': 2 },
    distribuicaoPorFabricante: { 'Honda': 1, 'Toyota': 1 },
  };

  const mockRecentRegistrations = [
    {
      id: 1,
      veiculo: 'Civic',
      marca: 'Honda',
      created: new Date('2024-01-01'),
    },
  ];

  
  const mockRepository = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  const mockStatisticsService = {
    calculateVehicleStatistics: jest.fn(),
    getRecentRegistrations: jest.fn(),
  };

  const mockFilterService = {
    buildWhereCondition: jest.fn(),
    parseQueryFilters: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VeiculosService,
        {
          provide: 'IVeiculosRepository',
          useValue: mockRepository,
        },
        {
          provide: 'IStatisticsService',
          useValue: mockStatisticsService,
        },
        {
          provide: 'IFilterService',
          useValue: mockFilterService,
        },
      ],
    }).compile();

    service = module.get<VeiculosService>(VeiculosService);
    repository = module.get<IVeiculosRepository>('IVeiculosRepository');
    statisticsService = module.get<IStatisticsService>('IStatisticsService');
    filterService = module.get<IFilterService>('IFilterService');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a vehicle successfully', async () => {
      
      const createDto: CreateVeiculoDto = {
        veiculo: 'Civic',
        marca: 'Honda',
        ano: 2022,
        cor: 'Prata',
        descricao: 'Sedan executivo',
        vendido: false,
      };
      mockRepository.create.mockResolvedValue(mockVeiculo);

      
      const result = await service.create(createDto);

      
      expect(result).toEqual(mockVeiculo);
      expect(repository.create).toHaveBeenCalledWith(createDto);
    });

    it('should throw error for invalid year', async () => {
      
      const createDto: CreateVeiculoDto = {
        veiculo: 'Civic',
        marca: 'Honda',
        ano: 1800, 
        cor: 'Prata',
      };

      
      await expect(service.create(createDto)).rejects.toThrow('Ano do veículo deve estar entre 1900 e o próximo ano');
    });

    it('should throw error for empty vehicle name', async () => {
      
      const createDto: CreateVeiculoDto = {
        veiculo: '', 
        marca: 'Honda',
        ano: 2022,
        cor: 'Prata',
      };

      
      await expect(service.create(createDto)).rejects.toThrow('Nome do veículo é obrigatório');
    });

    it('should throw error for empty brand', async () => {
      
      const createDto: CreateVeiculoDto = {
        veiculo: 'Civic',
        marca: '', 
        ano: 2022,
        cor: 'Prata',
      };

      
      await expect(service.create(createDto)).rejects.toThrow('Marca do veículo é obrigatória');
    });

    it('should handle repository errors', async () => {
      
      const createDto: CreateVeiculoDto = {
        veiculo: 'Civic',
        marca: 'Honda',
        ano: 2022,
        cor: 'Prata',
      };
      mockRepository.create.mockRejectedValue(new Error('Database error'));

      
      await expect(service.create(createDto)).rejects.toThrow('Database error');
    });
  });

  describe('findAll', () => {
    it('should return all vehicles without filters', async () => {
      
      mockRepository.findAll.mockResolvedValue(mockVeiculos);

      
      const result = await service.findAll();

      
      expect(result).toEqual(mockVeiculos);
      expect(repository.findAll).toHaveBeenCalledWith();
    });

    it('should return filtered vehicles', async () => {
      
      const filters = VehicleFilters.create('Honda', 2022, 'Prata');
      const whereCondition = { marca: 'Honda' };
      const filteredVeiculos = [mockVeiculo];

      mockFilterService.buildWhereCondition.mockReturnValue(whereCondition);
      mockRepository.findAll.mockResolvedValue(filteredVeiculos);

      
      const result = await service.findAll(filters);

      
      expect(result).toEqual(filteredVeiculos);
      expect(filterService.buildWhereCondition).toHaveBeenCalledWith(filters);
      expect(repository.findAll).toHaveBeenCalledWith(whereCondition);
    });

    it('should return all vehicles when filters are empty', async () => {
      
      const emptyFilters = VehicleFilters.empty();
      mockRepository.findAll.mockResolvedValue(mockVeiculos);

      
      const result = await service.findAll(emptyFilters);

      
      expect(result).toEqual(mockVeiculos);
      expect(repository.findAll).toHaveBeenCalledWith();
    });

    it('should handle repository errors', async () => {
      
      mockRepository.findAll.mockRejectedValue(new Error('Database error'));

      
      await expect(service.findAll()).rejects.toThrow('Database error');
    });
  });

  describe('findOne', () => {
    it('should return a vehicle by id', async () => {
      
      mockRepository.findById.mockResolvedValue(mockVeiculo);

      
      const result = await service.findOne(1);

      
      expect(result).toEqual(mockVeiculo);
      expect(repository.findById).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when vehicle not found', async () => {
      
      mockRepository.findById.mockResolvedValue(null);

      
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(999)).rejects.toThrow('Veículo com ID 999 não encontrado');
    });

    it('should handle repository errors', async () => {
      
      mockRepository.findById.mockRejectedValue(new Error('Database error'));

      
      await expect(service.findOne(1)).rejects.toThrow('Database error');
    });
  });

  describe('update', () => {
    it('should update a vehicle successfully', async () => {
      
      const updateDto: UpdateVeiculoDto = {
        vendido: true,
        descricao: 'Vendido!',
      };
      const updatedVeiculo = { ...mockVeiculo, ...updateDto };

      mockRepository.findById.mockResolvedValue(mockVeiculo);
      mockRepository.update.mockResolvedValue(updatedVeiculo);

      
      const result = await service.update(1, updateDto);

      
      expect(result).toEqual(updatedVeiculo);
      expect(repository.findById).toHaveBeenCalledWith(1);
      expect(repository.update).toHaveBeenCalledWith({
        ...mockVeiculo,
        ...updateDto,
      });
    });

    it('should throw NotFoundException when vehicle not found', async () => {
      
      const updateDto: UpdateVeiculoDto = { vendido: true };
      mockRepository.findById.mockResolvedValue(null);

      
      await expect(service.update(999, updateDto)).rejects.toThrow(NotFoundException);
    });

    it('should throw error for invalid year in update', async () => {
      
      const updateDto: UpdateVeiculoDto = { ano: 1800 };
      mockRepository.findById.mockResolvedValue(mockVeiculo);

      
      await expect(service.update(1, updateDto)).rejects.toThrow('Ano do veículo deve estar entre 1900 e o próximo ano');
    });

    it('should handle repository errors during update', async () => {
      
      const updateDto: UpdateVeiculoDto = { vendido: true };
      mockRepository.findById.mockResolvedValue(mockVeiculo);
      mockRepository.update.mockRejectedValue(new Error('Database error'));

      
      await expect(service.update(1, updateDto)).rejects.toThrow('Database error');
    });
  });

  describe('replace', () => {
    it('should replace a vehicle successfully', async () => {
      
      const replaceDto: CreateVeiculoDto = {
        veiculo: 'Civic Turbo',
        marca: 'Honda',
        ano: 2023,
        cor: 'Preto',
        descricao: 'Sedan executivo turbo',
        vendido: false,
      };
      const replacedVeiculo = { ...mockVeiculo, ...replaceDto };

      mockRepository.findById.mockResolvedValue(mockVeiculo);
      mockRepository.update.mockResolvedValue(replacedVeiculo);

      
      const result = await service.replace(1, replaceDto);

      
      expect(result).toEqual(replacedVeiculo);
      expect(repository.findById).toHaveBeenCalledWith(1);
      expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({
        ...replaceDto,
        id: 1,
        created: mockVeiculo.created,
      }));
    });

    it('should throw NotFoundException when vehicle not found', async () => {
      
      const replaceDto: CreateVeiculoDto = {
        veiculo: 'Civic',
        marca: 'Honda',
        ano: 2022,
        cor: 'Prata',
      };
      mockRepository.findById.mockResolvedValue(null);

      
      await expect(service.replace(999, replaceDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a vehicle successfully', async () => {
      
      mockRepository.findById.mockResolvedValue(mockVeiculo);
      mockRepository.remove.mockResolvedValue(undefined);

      
      const result = await service.remove(1);

      
      expect(result).toEqual({ message: 'Veículo com ID 1 removido com sucesso' });
      expect(repository.findById).toHaveBeenCalledWith(1);
      expect(repository.remove).toHaveBeenCalledWith(mockVeiculo);
    });

    it('should throw NotFoundException when vehicle not found', async () => {
      
      mockRepository.findById.mockResolvedValue(null);

      
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });

    it('should handle repository errors during removal', async () => {
      
      mockRepository.findById.mockResolvedValue(mockVeiculo);
      mockRepository.remove.mockRejectedValue(new Error('Database error'));

      
      await expect(service.remove(1)).rejects.toThrow('Database error');
    });
  });

  describe('findAllWithStatistics', () => {
    it('should return vehicles with statistics successfully', async () => {
      
      const queryFilters = { marca: 'Honda' };
      const parsedFilters = VehicleFilters.create('Honda');
      
      mockFilterService.parseQueryFilters.mockReturnValue(parsedFilters);
      mockFilterService.buildWhereCondition.mockReturnValue({ marca: 'Honda' });
      mockRepository.findAll.mockResolvedValueOnce([mockVeiculo]); 
      mockRepository.findAll.mockResolvedValueOnce(mockVeiculos); 
      mockStatisticsService.calculateVehicleStatistics.mockReturnValue(mockStatistics);
      mockStatisticsService.getRecentRegistrations.mockReturnValue(mockRecentRegistrations);

      
      const result = await service.findAllWithStatistics(queryFilters);

      
      expect(result).toMatchObject({
        data: [mockVeiculo],
        statistics: {
          total: mockStatistics.total,
          naoVendidos: mockStatistics.naoVendidos,
          distribuicaoPorDecada: mockStatistics.distribuicaoPorDecada,
          distribuicaoPorFabricante: mockStatistics.distribuicaoPorFabricante,
          ultimosRegistros: mockRecentRegistrations,
        },
        meta: expect.objectContaining({
          totalPages: 1,
          currentPage: 1,
          itemsPerPage: 1,
        }),
      });

      expect(filterService.parseQueryFilters).toHaveBeenCalledWith(queryFilters);
      expect(statisticsService.calculateVehicleStatistics).toHaveBeenCalledWith(mockVeiculos);
      expect(statisticsService.getRecentRegistrations).toHaveBeenCalledWith(mockVeiculos, 7);
    });

    it('should return all vehicles with statistics when no filters', async () => {
      
      mockFilterService.parseQueryFilters.mockReturnValue(VehicleFilters.empty());
      mockRepository.findAll.mockResolvedValue(mockVeiculos);
      mockStatisticsService.calculateVehicleStatistics.mockReturnValue(mockStatistics);
      mockStatisticsService.getRecentRegistrations.mockReturnValue(mockRecentRegistrations);

      
      const result = await service.findAllWithStatistics();

      
      expect(result.data).toEqual(mockVeiculos);
      expect(repository.findAll).toHaveBeenCalledTimes(2); 
    });

    it('should handle errors in statistics calculation', async () => {
      
      mockFilterService.parseQueryFilters.mockReturnValue(VehicleFilters.empty());
      mockRepository.findAll.mockResolvedValue(mockVeiculos);
      mockStatisticsService.calculateVehicleStatistics.mockImplementation(() => {
        throw new Error('Statistics calculation failed');
      });

      
      await expect(service.findAllWithStatistics()).rejects.toThrow('Statistics calculation failed');
    });
  });
});
