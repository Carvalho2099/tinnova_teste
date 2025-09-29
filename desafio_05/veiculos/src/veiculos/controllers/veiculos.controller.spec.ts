import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { VeiculosController } from './veiculos.controller';
import { VeiculosService } from '../services/veiculos.service';
import { CreateVeiculoDto } from '../dto/create-veiculo.dto';
import { UpdateVeiculoDto } from '../dto/update-veiculo.dto';
import { Veiculo } from '../entities/veiculo.entity';
import { VeiculosResponseDto } from '../dto/veiculos-response.dto';

describe('VeiculosController', () => {
  let controller: VeiculosController;
  let service: VeiculosService;

  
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

  const mockVeiculosResponse: VeiculosResponseDto = {
    data: [mockVeiculo],
    statistics: {
      total: 1,
      naoVendidos: 1,
      distribuicaoPorDecada: { '2020': 1 },
      distribuicaoPorFabricante: { 'Honda': 1 },
      ultimosRegistros: [{
        id: 1,
        veiculo: 'Civic',
        marca: 'Honda',
        created: new Date('2024-01-01'),
      }],
    },
    meta: {
      totalPages: 1,
      currentPage: 1,
      itemsPerPage: 1,
      generatedAt: '2024-01-01T00:00:00.000Z',
    },
  };

  
  const mockVeiculosService = {
    findAllWithStatistics: jest.fn(),
    create: jest.fn(),
    findOne: jest.fn(),
    replace: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VeiculosController],
      providers: [
        {
          provide: VeiculosService,
          useValue: mockVeiculosService,
        },
      ],
    }).compile();

    controller = module.get<VeiculosController>(VeiculosController);
    service = module.get<VeiculosService>(VeiculosService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAllWithStatistics', () => {
    it('should return vehicles with statistics successfully', async () => {
      
      mockVeiculosService.findAllWithStatistics.mockResolvedValue(mockVeiculosResponse);

      
      const result = await controller.findAllWithStatistics();

      
      expect(result).toEqual(mockVeiculosResponse);
      expect(service.findAllWithStatistics).toHaveBeenCalledWith({ marca: undefined, ano: undefined, cor: undefined });
    });

    it('should return filtered vehicles with statistics', async () => {
      
      const filters = { marca: 'Honda', ano: '2022', cor: 'Prata' };
      mockVeiculosService.findAllWithStatistics.mockResolvedValue(mockVeiculosResponse);

      
      const result = await controller.findAllWithStatistics('Honda', '2022', 'Prata');

      
      expect(result).toEqual(mockVeiculosResponse);
      expect(service.findAllWithStatistics).toHaveBeenCalledWith(filters);
    });

    it('should handle service errors gracefully', async () => {
      
      mockVeiculosService.findAllWithStatistics.mockRejectedValue(new Error('Database error'));

      
      await expect(controller.findAllWithStatistics()).rejects.toThrow('Database error');
    });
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
      mockVeiculosService.create.mockResolvedValue(mockVeiculo);

      
      const result = await controller.create(createDto);

      
      expect(result).toEqual(mockVeiculo);
      expect(service.create).toHaveBeenCalledWith(createDto);
    });

    it('should handle validation errors', async () => {
      
      const createDto: CreateVeiculoDto = {
        veiculo: '',
        marca: 'Honda',
        ano: 2022,
        cor: 'Prata',
      };
      mockVeiculosService.create.mockRejectedValue(new Error('Nome do veículo é obrigatório'));

      
      await expect(controller.create(createDto)).rejects.toThrow('Nome do veículo é obrigatório');
    });

    it('should handle service errors during creation', async () => {
      
      const createDto: CreateVeiculoDto = {
        veiculo: 'Civic',
        marca: 'Honda',
        ano: 2022,
        cor: 'Prata',
      };
      mockVeiculosService.create.mockRejectedValue(new Error('Database connection failed'));

      
      await expect(controller.create(createDto)).rejects.toThrow('Database connection failed');
    });
  });

  describe('findOne', () => {
    it('should return a vehicle by id successfully', async () => {
      
      mockVeiculosService.findOne.mockResolvedValue(mockVeiculo);

      
      const result = await controller.findOne(1);

      
      expect(result).toEqual(mockVeiculo);
      expect(service.findOne).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when vehicle not found', async () => {
      
      mockVeiculosService.findOne.mockRejectedValue(new NotFoundException('Veículo com ID 999 não encontrado'));

      
      await expect(controller.findOne(999)).rejects.toThrow(NotFoundException);
    });

    it('should handle invalid id parameter', async () => {
      
      mockVeiculosService.findOne.mockRejectedValue(new Error('Invalid ID format'));

      
      await expect(controller.findOne(-1)).rejects.toThrow();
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
      const updatedVeiculo = { ...mockVeiculo, ...replaceDto };
      mockVeiculosService.replace.mockResolvedValue(updatedVeiculo);

      
      const result = await controller.replace(1, replaceDto);

      
      expect(result).toEqual(updatedVeiculo);
      expect(service.replace).toHaveBeenCalledWith(1, replaceDto);
    });

    it('should throw NotFoundException when replacing non-existing vehicle', async () => {
      
      const replaceDto: CreateVeiculoDto = {
        veiculo: 'Civic Turbo',
        marca: 'Honda',
        ano: 2023,
        cor: 'Preto',
      };
      mockVeiculosService.replace.mockRejectedValue(new NotFoundException('Veículo com ID 999 não encontrado'));

      
      await expect(controller.replace(999, replaceDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a vehicle successfully', async () => {
      
      const updateDto: UpdateVeiculoDto = {
        vendido: true,
        descricao: 'Vendido!',
      };
      const updatedVeiculo = { ...mockVeiculo, ...updateDto };
      mockVeiculosService.update.mockResolvedValue(updatedVeiculo);

      
      const result = await controller.update(1, updateDto);

      
      expect(result).toEqual(updatedVeiculo);
      expect(service.update).toHaveBeenCalledWith(1, updateDto);
    });

    it('should throw NotFoundException when updating non-existing vehicle', async () => {
      
      const updateDto: UpdateVeiculoDto = { vendido: true };
      mockVeiculosService.update.mockRejectedValue(new NotFoundException('Veículo com ID 999 não encontrado'));

      
      await expect(controller.update(999, updateDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a vehicle successfully', async () => {
      
      const removeResponse = { message: 'Veículo com ID 1 removido com sucesso' };
      mockVeiculosService.remove.mockResolvedValue(removeResponse);

      
      const result = await controller.remove(1);

      
      expect(result).toEqual(removeResponse);
      expect(service.remove).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when removing non-existing vehicle', async () => {
      
      mockVeiculosService.remove.mockRejectedValue(new NotFoundException('Veículo com ID 999 não encontrado'));

      
      await expect(controller.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
