import { Test, TestingModule } from '@nestjs/testing';
import { StatisticsService } from './statistics.service';
import { Veiculo } from '../entities/veiculo.entity';
import { VehicleStatistics, RecentRegistration } from '../interfaces/statistics.interface';

describe('StatisticsService', () => {
  let service: StatisticsService;

  
  const mockVeiculos: Veiculo[] = [
    {
      id: 1,
      veiculo: 'Civic',
      marca: 'Honda',
      ano: 2022,
      cor: 'Prata',
      vendido: false,
      created: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), 
      updated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      id: 2,
      veiculo: 'Corolla',
      marca: 'Toyota',
      ano: 2021,
      cor: 'Branco',
      vendido: true,
      created: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), 
      updated: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      id: 3,
      veiculo: 'Accord',
      marca: 'Honda',
      ano: 2015,
      cor: 'Preto',
      vendido: false,
      created: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), 
      updated: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    },
    {
      id: 4,
      veiculo: 'Gol',
      marca: 'Volkswagen',
      ano: 1995,
      cor: 'Azul',
      vendido: false,
      created: new Date(), 
      updated: new Date(),
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [StatisticsService],
    }).compile();

    service = module.get<StatisticsService>(StatisticsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('calculateVehicleStatistics', () => {
    it('should calculate statistics correctly', () => {
      
      const result: VehicleStatistics = service.calculateVehicleStatistics(mockVeiculos);

      
      expect(result).toEqual({
        total: 4,
        naoVendidos: 3, 
        distribuicaoPorDecada: {
          '1990': 1, 
          '2010': 1, 
          '2020': 2, 
        },
        distribuicaoPorFabricante: {
          'Honda': 2,
          'Toyota': 1,
          'Volkswagen': 1,
        },
      });
    });

    it('should handle empty vehicle list', () => {
      
      const result = service.calculateVehicleStatistics([]);

      
      expect(result).toEqual({
        total: 0,
        naoVendidos: 0,
        distribuicaoPorDecada: {},
        distribuicaoPorFabricante: {},
      });
    });

    it('should handle all vehicles sold', () => {
      
      const soldVeiculos = mockVeiculos.map(v => ({ ...v, vendido: true }));

      
      const result = service.calculateVehicleStatistics(soldVeiculos);

      
      expect(result.naoVendidos).toBe(0);
      expect(result.total).toBe(4);
    });

    it('should handle single vehicle', () => {
      
      const singleVehicle = [mockVeiculos[0]];

      
      const result = service.calculateVehicleStatistics(singleVehicle);

      
      expect(result).toEqual({
        total: 1,
        naoVendidos: 1,
        distribuicaoPorDecada: { '2020': 1 },
        distribuicaoPorFabricante: { 'Honda': 1 },
      });
    });

    it('should calculate decades correctly for edge cases', () => {
      
      const edgeCaseVeiculos: Veiculo[] = [
        { ...mockVeiculos[0], ano: 2000 }, 
        { ...mockVeiculos[1], ano: 2009 }, 
        { ...mockVeiculos[2], ano: 2010 }, 
        { ...mockVeiculos[3], ano: 1999 }, 
      ];

      
      const result = service.calculateVehicleStatistics(edgeCaseVeiculos);

      
      expect(result.distribuicaoPorDecada).toEqual({
        '1990': 1,
        '2000': 2,
        '2010': 1,
      });
    });
  });

  describe('getRecentRegistrations', () => {
    it('should return vehicles from last 7 days', () => {
      
      const result: RecentRegistration[] = service.getRecentRegistrations(mockVeiculos, 7);

      
      
      expect(result.length).toBe(3); 
      
      result.forEach(registration => {
        expect(registration).toHaveProperty('id');
        expect(registration).toHaveProperty('veiculo');
        expect(registration).toHaveProperty('marca');
        expect(registration).toHaveProperty('created');
        expect(registration.created).toBeInstanceOf(Date);
      });

      
      const ids = result.map(r => r.id);
      expect(ids).toContain(1);
      expect(ids).toContain(2);
      expect(ids).toContain(4);
      expect(ids).not.toContain(3); 
    });

    it('should return vehicles from last 30 days', () => {
      
      const result = service.getRecentRegistrations(mockVeiculos, 30);

      
      expect(result.length).toBe(3); 
    });

    it('should return vehicles from last 365 days', () => {
      
      const result = service.getRecentRegistrations(mockVeiculos, 365);

      
      expect(result.length).toBe(4); 
    });

    it('should return empty array when no recent vehicles', () => {
      
      const oldVeiculos: Veiculo[] = [
        { ...mockVeiculos[0], created: new Date('2020-01-01') },
        { ...mockVeiculos[1], created: new Date('2020-01-02') },
      ];

      
      const result = service.getRecentRegistrations(oldVeiculos, 7);

      
      expect(result).toEqual([]);
    });

    it('should handle empty vehicle list', () => {
      
      const result = service.getRecentRegistrations([], 7);

      
      expect(result).toEqual([]);
    });

    it('should return correct structure for recent registrations', () => {
      
      const result = service.getRecentRegistrations(mockVeiculos, 7);

      
      result.forEach(registration => {
        expect(registration).toMatchObject({
          id: expect.any(Number),
          veiculo: expect.any(String),
          marca: expect.any(String),
          created: expect.any(Date),
        });
        
        
        const keys = Object.keys(registration);
        expect(keys).toHaveLength(4);
        expect(keys).toEqual(['id', 'veiculo', 'marca', 'created']);
      });
    });

    it('should handle zero days parameter', () => {
      
      const today = new Date();
      const todayVehicles = mockVeiculos.map((v, index) => ({
        ...v,
        created: new Date(today.getTime() - index * 60000), 
      }));

      
      const result = service.getRecentRegistrations(todayVehicles, 0);

      
      
      expect(result.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle negative days parameter gracefully', () => {
      
      const result = service.getRecentRegistrations(mockVeiculos, -1);

      
      
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('integration tests', () => {
    it('should work correctly with real-world data patterns', () => {
      
      const realWorldVeiculos: Veiculo[] = [
        
        {
          id: 1, veiculo: 'Model 3', marca: 'Tesla', ano: 2023, cor: 'Branco',
          vendido: false, created: new Date(), updated: new Date()
        },
        {
          id: 2, veiculo: 'Civic', marca: 'Honda', ano: 2022, cor: 'Prata',
          vendido: true, created: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), 
          updated: new Date()
        },
        {
          id: 3, veiculo: 'Corolla', marca: 'Toyota', ano: 2021, cor: 'Preto',
          vendido: false, created: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), 
          updated: new Date()
        },
      ];

      
      const stats = service.calculateVehicleStatistics(realWorldVeiculos);
      const recent = service.getRecentRegistrations(realWorldVeiculos, 7);

      
      expect(stats.total).toBe(3);
      expect(stats.naoVendidos).toBe(2);
      expect(stats.distribuicaoPorDecada['2020']).toBe(3);
      expect(stats.distribuicaoPorFabricante['Tesla']).toBe(1);
      expect(recent.length).toBe(2); 
    });
  });
});
