import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VeiculosRepository } from './veiculos.repository';
import { Veiculo } from '../entities/veiculo.entity';
import { CreateVeiculoDto } from '../dto/create-veiculo.dto';

describe('VeiculosRepository', () => {
  let repository: VeiculosRepository;
  let typeormRepository: Repository<Veiculo>;

  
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

  
  const mockTypeOrmRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VeiculosRepository,
        {
          provide: getRepositoryToken(Veiculo),
          useValue: mockTypeOrmRepository,
        },
      ],
    }).compile();

    repository = module.get<VeiculosRepository>(VeiculosRepository);
    typeormRepository = module.get<Repository<Veiculo>>(getRepositoryToken(Veiculo));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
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

      mockTypeOrmRepository.create.mockReturnValue(mockVeiculo);
      mockTypeOrmRepository.save.mockResolvedValue(mockVeiculo);

      
      const result = await repository.create(createDto);

      
      expect(result).toEqual(mockVeiculo);
      expect(typeormRepository.create).toHaveBeenCalledWith({
        ...createDto,
        vendido: false,
      });
      expect(typeormRepository.save).toHaveBeenCalledWith(mockVeiculo);
    });

    it('should set default vendido to false when not provided', async () => {
      
      const createDto: CreateVeiculoDto = {
        veiculo: 'Civic',
        marca: 'Honda',
        ano: 2022,
        cor: 'Prata',
      };

      mockTypeOrmRepository.create.mockReturnValue(mockVeiculo);
      mockTypeOrmRepository.save.mockResolvedValue(mockVeiculo);

      
      await repository.create(createDto);

      
      expect(typeormRepository.create).toHaveBeenCalledWith({
        ...createDto,
        vendido: false,
      });
    });

    it('should preserve vendido value when provided', async () => {
      
      const createDto: CreateVeiculoDto = {
        veiculo: 'Civic',
        marca: 'Honda',
        ano: 2022,
        cor: 'Prata',
        vendido: true,
      };

      mockTypeOrmRepository.create.mockReturnValue({ ...mockVeiculo, vendido: true });
      mockTypeOrmRepository.save.mockResolvedValue({ ...mockVeiculo, vendido: true });

      
      await repository.create(createDto);

      
      expect(typeormRepository.create).toHaveBeenCalledWith({
        ...createDto,
        vendido: true,
      });
    });

    it('should handle TypeORM create errors', async () => {
      
      const createDto: CreateVeiculoDto = {
        veiculo: 'Civic',
        marca: 'Honda',
        ano: 2022,
        cor: 'Prata',
      };

      mockTypeOrmRepository.create.mockImplementation(() => {
        throw new Error('TypeORM create error');
      });

      
      await expect(repository.create(createDto)).rejects.toThrow('TypeORM create error');
    });

    it('should handle TypeORM save errors', async () => {
      
      const createDto: CreateVeiculoDto = {
        veiculo: 'Civic',
        marca: 'Honda',
        ano: 2022,
        cor: 'Prata',
      };

      mockTypeOrmRepository.create.mockReturnValue(mockVeiculo);
      mockTypeOrmRepository.save.mockRejectedValue(new Error('Database save error'));

      
      await expect(repository.create(createDto)).rejects.toThrow('Database save error');
    });
  });

  describe('findAll', () => {
    it('should return all vehicles without conditions', async () => {
      
      mockTypeOrmRepository.find.mockResolvedValue(mockVeiculos);

      
      const result = await repository.findAll();

      
      expect(result).toEqual(mockVeiculos);
      expect(typeormRepository.find).toHaveBeenCalledWith({
        where: {},
        order: { created: 'DESC' },
      });
    });

    it('should return vehicles with where conditions', async () => {
      
      const whereCondition = { marca: 'Honda' };
      const filteredVeiculos = [mockVeiculo];
      mockTypeOrmRepository.find.mockResolvedValue(filteredVeiculos);

      
      const result = await repository.findAll(whereCondition);

      
      expect(result).toEqual(filteredVeiculos);
      expect(typeormRepository.find).toHaveBeenCalledWith({
        where: whereCondition,
        order: { created: 'DESC' },
      });
    });

    it('should handle empty where conditions object', async () => {
      
      const whereCondition = {};
      mockTypeOrmRepository.find.mockResolvedValue(mockVeiculos);

      
      const result = await repository.findAll(whereCondition);

      
      expect(result).toEqual(mockVeiculos);
      expect(typeormRepository.find).toHaveBeenCalledWith({
        where: {},
        order: { created: 'DESC' },
      });
    });

    it('should handle null where conditions', async () => {
      
      mockTypeOrmRepository.find.mockResolvedValue(mockVeiculos);

      
      const result = await repository.findAll(null);

      
      expect(result).toEqual(mockVeiculos);
      expect(typeormRepository.find).toHaveBeenCalledWith({
        where: {},
        order: { created: 'DESC' },
      });
    });

    it('should handle undefined where conditions', async () => {
      
      mockTypeOrmRepository.find.mockResolvedValue(mockVeiculos);

      
      const result = await repository.findAll(undefined);

      
      expect(result).toEqual(mockVeiculos);
      expect(typeormRepository.find).toHaveBeenCalledWith({
        where: {},
        order: { created: 'DESC' },
      });
    });

    it('should handle complex where conditions', async () => {
      
      const whereCondition = {
        marca: 'Honda',
        ano: 2022,
        vendido: false,
      };
      mockTypeOrmRepository.find.mockResolvedValue([mockVeiculo]);

      
      const result = await repository.findAll(whereCondition);

      
      expect(result).toEqual([mockVeiculo]);
      expect(typeormRepository.find).toHaveBeenCalledWith({
        where: whereCondition,
        order: { created: 'DESC' },
      });
    });

    it('should handle TypeORM find errors', async () => {
      
      mockTypeOrmRepository.find.mockRejectedValue(new Error('Database find error'));

      
      await expect(repository.findAll()).rejects.toThrow('Database find error');
    });

    it('should return empty array when no vehicles found', async () => {
      
      mockTypeOrmRepository.find.mockResolvedValue([]);

      
      const result = await repository.findAll();

      
      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('should find a vehicle by id', async () => {
      
      mockTypeOrmRepository.findOne.mockResolvedValue(mockVeiculo);

      
      const result = await repository.findById(1);

      
      expect(result).toEqual(mockVeiculo);
      expect(typeormRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
    });

    it('should return null when vehicle not found', async () => {
      
      mockTypeOrmRepository.findOne.mockResolvedValue(null);

      
      const result = await repository.findById(999);

      
      expect(result).toBeNull();
      expect(typeormRepository.findOne).toHaveBeenCalledWith({ where: { id: 999 } });
    });

    it('should handle TypeORM findOne errors', async () => {
      
      mockTypeOrmRepository.findOne.mockRejectedValue(new Error('Database findOne error'));

      
      await expect(repository.findById(1)).rejects.toThrow('Database findOne error');
    });

    it('should handle zero id', async () => {
      
      mockTypeOrmRepository.findOne.mockResolvedValue(null);

      
      const result = await repository.findById(0);

      
      expect(result).toBeNull();
      expect(typeormRepository.findOne).toHaveBeenCalledWith({ where: { id: 0 } });
    });

    it('should handle negative id', async () => {
      
      mockTypeOrmRepository.findOne.mockResolvedValue(null);

      
      const result = await repository.findById(-1);

      
      expect(result).toBeNull();
      expect(typeormRepository.findOne).toHaveBeenCalledWith({ where: { id: -1 } });
    });
  });

  describe('update', () => {
    it('should update a vehicle successfully', async () => {
      
      const updatedVeiculo = { ...mockVeiculo, vendido: true };
      mockTypeOrmRepository.save.mockResolvedValue(updatedVeiculo);

      
      const result = await repository.update(updatedVeiculo);

      
      expect(result).toEqual(updatedVeiculo);
      expect(typeormRepository.save).toHaveBeenCalledWith(updatedVeiculo);
    });

    it('should handle TypeORM save errors during update', async () => {
      
      mockTypeOrmRepository.save.mockRejectedValue(new Error('Database update error'));

      
      await expect(repository.update(mockVeiculo)).rejects.toThrow('Database update error');
    });

    it('should handle updating vehicle with new fields', async () => {
      
      const updatedVeiculo = {
        ...mockVeiculo,
        veiculo: 'Civic Turbo',
        descricao: 'Updated description',
        updated: new Date('2024-02-01'),
      };
      mockTypeOrmRepository.save.mockResolvedValue(updatedVeiculo);

      
      const result = await repository.update(updatedVeiculo);

      
      expect(result).toEqual(updatedVeiculo);
      expect(typeormRepository.save).toHaveBeenCalledWith(updatedVeiculo);
    });
  });

  describe('remove', () => {
    it('should remove a vehicle successfully', async () => {
      
      mockTypeOrmRepository.remove.mockResolvedValue(undefined);

      
      await repository.remove(mockVeiculo);

      
      expect(typeormRepository.remove).toHaveBeenCalledWith(mockVeiculo);
    });

    it('should handle TypeORM remove errors', async () => {
      
      mockTypeOrmRepository.remove.mockRejectedValue(new Error('Database remove error'));

      
      await expect(repository.remove(mockVeiculo)).rejects.toThrow('Database remove error');
    });

    it('should handle removing null vehicle gracefully', async () => {
      
      mockTypeOrmRepository.remove.mockRejectedValue(new Error('Cannot remove null entity'));

      
      
      await expect(repository.remove(null as any)).rejects.toThrow();
    });
  });

  describe('hasConditions helper method', () => {
    it('should detect non-empty conditions', async () => {
      
      const whereCondition = { marca: 'Honda' };
      mockTypeOrmRepository.find.mockResolvedValue([]);

      
      await repository.findAll(whereCondition);

      
      expect(typeormRepository.find).toHaveBeenCalledWith({
        where: whereCondition,
        order: { created: 'DESC' },
      });
    });

    it('should handle conditions with empty strings', async () => {
      
      const whereCondition = { marca: '' };
      mockTypeOrmRepository.find.mockResolvedValue([]);

      
      await repository.findAll(whereCondition);

      
      expect(typeormRepository.find).toHaveBeenCalledWith({
        where: whereCondition,
        order: { created: 'DESC' },
      });
    });

    it('should handle conditions with zero values', async () => {
      
      const whereCondition = { ano: 0 };
      mockTypeOrmRepository.find.mockResolvedValue([]);

      
      await repository.findAll(whereCondition);

      
      expect(typeormRepository.find).toHaveBeenCalledWith({
        where: whereCondition,
        order: { created: 'DESC' },
      });
    });

    it('should handle conditions with boolean values', async () => {
      
      const whereCondition = { vendido: false };
      mockTypeOrmRepository.find.mockResolvedValue([]);

      
      await repository.findAll(whereCondition);

      
      expect(typeormRepository.find).toHaveBeenCalledWith({
        where: whereCondition,
        order: { created: 'DESC' },
      });
    });
  });

  describe('integration scenarios', () => {
    it('should handle complete CRUD cycle', async () => {
      
      const createDto: CreateVeiculoDto = {
        veiculo: 'Test Vehicle',
        marca: 'Test Brand',
        ano: 2023,
        cor: 'Test Color',
      };

      const createdVeiculo = { ...mockVeiculo, ...createDto };
      const updatedVeiculo = { ...createdVeiculo, vendido: true };

      
      mockTypeOrmRepository.create.mockReturnValue(createdVeiculo);
      mockTypeOrmRepository.save
        .mockResolvedValueOnce(createdVeiculo) 
        .mockResolvedValueOnce(updatedVeiculo); 
      mockTypeOrmRepository.findOne.mockResolvedValue(createdVeiculo);
      mockTypeOrmRepository.find.mockResolvedValue([createdVeiculo]);
      mockTypeOrmRepository.remove.mockResolvedValue(undefined);

      
      const created = await repository.create(createDto);
      expect(created).toEqual(createdVeiculo);

      
      const allVehicles = await repository.findAll();
      expect(allVehicles).toContain(createdVeiculo);

      
      const foundVehicle = await repository.findById(created.id);
      expect(foundVehicle).toEqual(createdVeiculo);

      
      const updated = await repository.update(updatedVeiculo);
      expect(updated.vendido).toBe(true);

      
      await repository.remove(updated);
      expect(typeormRepository.remove).toHaveBeenCalledWith(updated);
    });
  });
});
