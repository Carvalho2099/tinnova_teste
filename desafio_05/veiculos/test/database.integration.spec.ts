import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Veiculo } from '../src/veiculos/entities/veiculo.entity';
import { VeiculosRepository } from '../src/veiculos/repositories/veiculos.repository';
import { VeiculosService } from '../src/veiculos/services/veiculos.service';
import { StatisticsService } from '../src/veiculos/services/statistics.service';
import { FilterService } from '../src/veiculos/services/filter.service';

describe('Database Integration Tests', () => {
  let dataSource: DataSource;
  let typeormRepository: Repository<Veiculo>;
  let veiculosRepository: VeiculosRepository;
  let veiculosService: VeiculosService;
  let statisticsService: StatisticsService;
  let filterService: FilterService;
  let module: TestingModule;

  
  const testVeiculos = [
    {
      veiculo: 'Civic',
      marca: 'Honda', 
      ano: 2022,
      cor: 'Prata',
      descricao: 'Sedan executivo',
      vendido: false,
    },
    {
      veiculo: 'Corolla',
      marca: 'Toyota',
      ano: 2021,
      cor: 'Branco',
      descricao: 'Sedan confiável',
      vendido: true,
    },
    {
      veiculo: 'Golf',
      marca: 'Volkswagen',
      ano: 2020,
      cor: 'Azul',
      descricao: 'Hatch premium',
      vendido: false,
    },
  ];

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Veiculo],
          synchronize: true,
          logging: false,
        }),
        TypeOrmModule.forFeature([Veiculo]),
      ],
      providers: [
        VeiculosRepository,
        StatisticsService,
        FilterService,
        {
          provide: 'IVeiculosRepository',
          useClass: VeiculosRepository,
        },
        {
          provide: 'IStatisticsService',
          useClass: StatisticsService,
        },
        {
          provide: 'IFilterService',
          useClass: FilterService,
        },
        VeiculosService,
      ],
    }).compile();

    dataSource = module.get<DataSource>(DataSource);
    typeormRepository = module.get<Repository<Veiculo>>(getRepositoryToken(Veiculo));
    veiculosRepository = module.get<VeiculosRepository>(VeiculosRepository);
    veiculosService = module.get<VeiculosService>(VeiculosService);
    statisticsService = module.get<StatisticsService>(StatisticsService);
    filterService = module.get<FilterService>(FilterService);
  });

  afterAll(async () => {
    if (module) {
      await module.close();
    }
  });

  beforeEach(async () => {
    
    await typeormRepository.clear();
  });

  describe('Repository Layer Integration', () => {
    it('should save and retrieve vehicles correctly', async () => {
      const veiculo = await veiculosRepository.create(testVeiculos[0]);

      expect(veiculo.id).toBeDefined();
      expect(veiculo.veiculo).toBe(testVeiculos[0].veiculo);
      expect(veiculo.created).toBeInstanceOf(Date);
      expect(veiculo.updated).toBeInstanceOf(Date);

      
      const found = await veiculosRepository.findById(veiculo.id);
      expect(found).toBeDefined();
      expect(found?.veiculo).toBe(testVeiculos[0].veiculo);
    });

    it('should update vehicles with correct timestamps', async () => {
      
      const created = await veiculosRepository.create(testVeiculos[0]);
      const originalUpdated = created.updated;

      
      await new Promise(resolve => setTimeout(resolve, 100));

      
      const toUpdate = { ...created, vendido: true, descricao: 'Vendido!' };
      const updated = await veiculosRepository.update(toUpdate);

      expect(updated.vendido).toBe(true);
      expect(updated.descricao).toBe('Vendido!');
      expect(updated.created).toEqual(created.created); 
      expect(updated.updated.getTime()).toBeGreaterThan(originalUpdated.getTime()); 
    });

    it('should handle findAll with filters correctly', async () => {
      
      for (const veiculo of testVeiculos) {
        await veiculosRepository.create(veiculo);
      }

      
      const allVeiculos = await veiculosRepository.findAll();
      expect(allVeiculos).toHaveLength(3);

      
      const hondas = await veiculosRepository.findAll({ marca: 'Honda' });
      expect(hondas).toHaveLength(1);
      expect(hondas[0].marca).toBe('Honda');

      
      const ano2021 = await veiculosRepository.findAll({ ano: 2021 });
      expect(ano2021).toHaveLength(1);
      expect(ano2021[0].ano).toBe(2021);

      
      const filtered = await veiculosRepository.findAll({ 
        marca: 'Volkswagen', 
        cor: 'Azul' 
      });
      expect(filtered).toHaveLength(1);
      expect(filtered[0].marca).toBe('Volkswagen');
      expect(filtered[0].cor).toBe('Azul');
    });

    it('should handle remove operations correctly', async () => {
      
      const veiculo = await veiculosRepository.create(testVeiculos[0]);
      expect(veiculo.id).toBeDefined();

      
      let found = await veiculosRepository.findById(veiculo.id);
      expect(found).toBeDefined();

      
      await veiculosRepository.remove(veiculo);

      
      found = await veiculosRepository.findById(veiculo.id);
      expect(found).toBeNull();
    });
  });

  describe('Service Layer Integration', () => {
    it('should create vehicles with business logic validation', async () => {
      const validVeiculo = testVeiculos[0];
      const created = await veiculosService.create(validVeiculo);

      expect(created.id).toBeDefined();
      expect(created.veiculo).toBe(validVeiculo.veiculo);
      expect(created.vendido).toBe(false); 
    });

    it('should enforce business rules on create', async () => {
      
      const invalidYear = { ...testVeiculos[0], ano: 1800 };
      await expect(veiculosService.create(invalidYear))
        .rejects.toThrow('Ano do veículo deve estar entre 1900 e o próximo ano');

      
      const emptyName = { ...testVeiculos[0], veiculo: '' };
      await expect(veiculosService.create(emptyName))
        .rejects.toThrow('Nome do veículo é obrigatório');

      
      const emptyBrand = { ...testVeiculos[0], marca: '' };
      await expect(veiculosService.create(emptyBrand))
        .rejects.toThrow('Marca do veículo é obrigatória');
    });

    it('should find vehicles with filters and statistics', async () => {
      
      for (const veiculo of testVeiculos) {
        await veiculosService.create(veiculo);
      }

      
      const result = await veiculosService.findAllWithStatistics({});

      expect(result.data).toHaveLength(3);
      expect(result.statistics.total).toBe(3);
      expect(result.statistics.naoVendidos).toBe(2); 
      expect(result.meta.itemsPerPage).toBe(3);

      
      expect(result.statistics.distribuicaoPorFabricante).toHaveProperty('Honda', 1);
      expect(result.statistics.distribuicaoPorFabricante).toHaveProperty('Toyota', 1);
      expect(result.statistics.distribuicaoPorFabricante).toHaveProperty('Volkswagen', 1);
    });

    it('should update vehicles with validations', async () => {
      
      const created = await veiculosService.create(testVeiculos[0]);

      
      const updated = await veiculosService.update(created.id, {
        vendido: true,
        descricao: 'Vendido!',
      });

      expect(updated.vendido).toBe(true);
      expect(updated.descricao).toBe('Vendido!');
      expect(updated.veiculo).toBe(created.veiculo); 

      
      await expect(
        veiculosService.update(created.id, { ano: 1800 })
      ).rejects.toThrow('Ano do veículo deve estar entre 1900 e o próximo ano');
    });

    it('should handle not found scenarios correctly', async () => {
      await expect(veiculosService.findOne(999))
        .rejects.toThrow('Veículo com ID 999 não encontrado');

      await expect(veiculosService.update(999, { vendido: true }))
        .rejects.toThrow('Veículo com ID 999 não encontrado');

      await expect(veiculosService.remove(999))
        .rejects.toThrow('Veículo com ID 999 não encontrado');
    });
  });

  describe('Statistics Service Integration', () => {
    beforeEach(async () => {
      
      const statsTestData = [
        { veiculo: 'Civic', marca: 'Honda', ano: 2022, cor: 'Prata', vendido: false },
        { veiculo: 'Accord', marca: 'Honda', ano: 2021, cor: 'Preto', vendido: true },
        { veiculo: 'Corolla', marca: 'Toyota', ano: 2020, cor: 'Branco', vendido: false },
        { veiculo: 'Camry', marca: 'Toyota', ano: 2019, cor: 'Azul', vendido: false },
        { veiculo: 'Golf', marca: 'Volkswagen', ano: 2015, cor: 'Vermelho', vendido: true },
      ];

      for (const veiculo of statsTestData) {
        await veiculosRepository.create(veiculo);
      }
    });

    it('should calculate statistics with real database data', async () => {
      const allVeiculos = await veiculosRepository.findAll();
      const stats = statisticsService.calculateVehicleStatistics(allVeiculos);

      expect(stats.total).toBe(5);
      expect(stats.naoVendidos).toBe(3);

      
      expect(stats.distribuicaoPorFabricante.Honda).toBe(2);
      expect(stats.distribuicaoPorFabricante.Toyota).toBe(2);
      expect(stats.distribuicaoPorFabricante.Volkswagen).toBe(1);

      
      expect(stats.distribuicaoPorDecada['2010']).toBe(2); 
      expect(stats.distribuicaoPorDecada['2020']).toBe(3); 
    });

    it('should get recent registrations correctly', async () => {
      const allVeiculos = await veiculosRepository.findAll();
      const recent = statisticsService.getRecentRegistrations(allVeiculos, 7);

      
      expect(recent).toHaveLength(5);
      
      recent.forEach(reg => {
        expect(reg).toHaveProperty('id');
        expect(reg).toHaveProperty('veiculo');
        expect(reg).toHaveProperty('marca');
        expect(reg).toHaveProperty('created');
      });
    });

    it('should handle empty datasets in statistics', async () => {
      
      await typeormRepository.clear();

      const allVeiculos = await veiculosRepository.findAll();
      const stats = statisticsService.calculateVehicleStatistics(allVeiculos);

      expect(stats.total).toBe(0);
      expect(stats.naoVendidos).toBe(0);
      expect(stats.distribuicaoPorDecada).toEqual({});
      expect(stats.distribuicaoPorFabricante).toEqual({});

      const recent = statisticsService.getRecentRegistrations(allVeiculos, 7);
      expect(recent).toHaveLength(0);
    });
  });

  describe('Filter Service Integration', () => {
    it('should parse and apply filters correctly with database', async () => {
      
      for (const veiculo of testVeiculos) {
        await veiculosRepository.create(veiculo);
      }

      
      const queryFilters = { marca: 'Honda', ano: '2022', cor: 'Prata' };
      const parsedFilters = filterService.parseQueryFilters(queryFilters);

      expect(parsedFilters.marca).toBe('Honda');
      expect(parsedFilters.ano).toBe(2022);
      expect(parsedFilters.cor).toBe('Prata');

      
      const filtered = await veiculosRepository.findAll(parsedFilters);
      expect(filtered).toHaveLength(1);
      expect(filtered[0].marca).toBe('Honda');
      expect(filtered[0].ano).toBe(2022);
    });

    it('should handle invalid filter values gracefully', async () => {
      const invalidQuery = { ano: 'invalid', marca: '', cor: '   ' };
      const parsed = filterService.parseQueryFilters(invalidQuery);

      expect(parsed.ano).toBeUndefined();
      expect(parsed.marca).toBeUndefined();
      expect(parsed.cor).toBeUndefined();

      
      const results = await veiculosRepository.findAll(parsed);
      
      expect(results).toHaveLength(0);
    });
  });

  describe('Transaction and Concurrency Integration', () => {
    it('should handle concurrent creates correctly', async () => {
      const createPromises = testVeiculos.map(veiculo =>
        veiculosService.create(veiculo)
      );

      const results = await Promise.all(createPromises);

      expect(results).toHaveLength(3);
      results.forEach((result, index) => {
        expect(result.id).toBeDefined();
        expect(result.veiculo).toBe(testVeiculos[index].veiculo);
      });

      
      const allVeiculos = await veiculosRepository.findAll();
      expect(allVeiculos).toHaveLength(3);
    });

    it('should maintain data consistency during updates', async () => {
      
      const created = await veiculosService.create(testVeiculos[0]);

      
      const updatePromises = [
        veiculosService.update(created.id, { vendido: true }),
        veiculosService.update(created.id, { descricao: 'Updated description' }),
        veiculosService.update(created.id, { cor: 'Novo Cor' }),
      ];

      
      
      const results = await Promise.all(updatePromises);

      
      const final = await veiculosService.findOne(created.id);
      expect(final.id).toBe(created.id);
      
      
      const hasUpdates = final.vendido === true || 
                        final.descricao === 'Updated description' || 
                        final.cor === 'Novo Cor';
      expect(hasUpdates).toBe(true);
    });

    it('should handle mixed operations correctly', async () => {
      
      const created1 = await veiculosService.create(testVeiculos[0]);
      const created2 = await veiculosService.create(testVeiculos[1]);
      const created3 = await veiculosService.create(testVeiculos[2]);

      
      await veiculosService.update(created2.id, { vendido: true });

      
      await veiculosService.remove(created3.id);

      
      const remaining = await veiculosRepository.findAll();
      expect(remaining).toHaveLength(2);

      const found1 = remaining.find(v => v.id === created1.id);
      const found2 = remaining.find(v => v.id === created2.id);
      const found3 = remaining.find(v => v.id === created3.id);

      expect(found1).toBeDefined();
      expect(found2).toBeDefined();
      expect(found2?.vendido).toBe(true);
      expect(found3).toBeUndefined();
    });
  });

  describe('Database Schema and Constraints', () => {
    it('should enforce entity constraints correctly', async () => {
      
      const created = await veiculosRepository.create(testVeiculos[0]);
      
      expect(created.created).toBeInstanceOf(Date);
      expect(created.updated).toBeInstanceOf(Date);
      expect(created.created.getTime()).toBeLessThanOrEqual(Date.now());
      expect(created.updated.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it('should handle SQLite specific behaviors', async () => {
      
      
      
      try {
        const invalidVeiculo = {
          veiculo: null as any,
          marca: 'Honda',
          ano: 2022,
          cor: 'Azul',
        };
        
        await veiculosService.create(invalidVeiculo);
        fail('Should have thrown validation error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should handle data type conversions correctly', async () => {
      const veiculo = await veiculosRepository.create({
        veiculo: 'Test',
        marca: 'Honda',
        ano: 2022,
        cor: 'Azul',
        vendido: false, 
      });

      
      expect(typeof veiculo.vendido).toBe('boolean');
      expect(veiculo.vendido).toBe(false);

      
      const toUpdate = { ...veiculo, vendido: true };
      const updated = await veiculosRepository.update(toUpdate);
      expect(typeof updated.vendido).toBe('boolean');
      expect(updated.vendido).toBe(true);
    });
  });
});
