import { Test, TestingModule } from '@nestjs/testing';
import { FilterService } from './filter.service';
import { VehicleFilters, QueryFilters } from '../interfaces/filter.interface';

describe('FilterService', () => {
  let service: FilterService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FilterService],
    }).compile();

    service = module.get<FilterService>(FilterService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('buildWhereCondition', () => {
    it('should build where condition with all filters', () => {
      
      const filters = VehicleFilters.create('Honda', 2022, 'Prata');

      
      const result = service.buildWhereCondition(filters);

      
      expect(result).toHaveProperty('marca');
      expect(result).toHaveProperty('ano', 2022);
      expect(result).toHaveProperty('cor');
      
      
      expect(result.marca._type).toBe('like');
      expect(result.marca._value).toBe('%Honda%');
      expect(result.cor._type).toBe('like');
      expect(result.cor._value).toBe('%Prata%');
    });

    it('should build where condition with only marca filter', () => {
      
      const filters = VehicleFilters.create('Toyota');

      
      const result = service.buildWhereCondition(filters);

      
      expect(result).toHaveProperty('marca');
      expect(result).not.toHaveProperty('ano');
      expect(result).not.toHaveProperty('cor');
      expect(result.marca._value).toBe('%Toyota%');
    });

    it('should build where condition with only ano filter', () => {
      
      const filters = VehicleFilters.create(undefined, 2021);

      
      const result = service.buildWhereCondition(filters);

      
      expect(result).not.toHaveProperty('marca');
      expect(result).toHaveProperty('ano', 2021);
      expect(result).not.toHaveProperty('cor');
    });

    it('should build where condition with only cor filter', () => {
      
      const filters = VehicleFilters.create(undefined, undefined, 'Azul');

      
      const result = service.buildWhereCondition(filters);

      
      expect(result).not.toHaveProperty('marca');
      expect(result).not.toHaveProperty('ano');
      expect(result).toHaveProperty('cor');
      expect(result.cor._value).toBe('%Azul%');
    });

    it('should return empty object for empty filters', () => {
      
      const filters = VehicleFilters.empty();

      
      const result = service.buildWhereCondition(filters);

      
      expect(result).toEqual({});
    });

    it('should handle marca and ano filters', () => {
      
      const filters = VehicleFilters.create('BMW', 2020);

      
      const result = service.buildWhereCondition(filters);

      
      expect(result.marca._value).toBe('%BMW%');
      expect(result.ano).toBe(2020);
      expect(result).not.toHaveProperty('cor');
    });

    it('should handle marca and cor filters', () => {
      
      const filters = VehicleFilters.create('Audi', undefined, 'Vermelho');

      
      const result = service.buildWhereCondition(filters);

      
      expect(result.marca._value).toBe('%Audi%');
      expect(result.cor._value).toBe('%Vermelho%');
      expect(result).not.toHaveProperty('ano');
    });

    it('should handle ano and cor filters', () => {
      
      const filters = VehicleFilters.create(undefined, 2019, 'Verde');

      
      const result = service.buildWhereCondition(filters);

      
      expect(result.ano).toBe(2019);
      expect(result.cor._value).toBe('%Verde%');
      expect(result).not.toHaveProperty('marca');
    });
  });

  describe('parseQueryFilters', () => {
    it('should parse all query filters correctly', () => {
      
      const queryFilters: QueryFilters = {
        marca: 'Honda',
        ano: '2022',
        cor: 'Prata',
      };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.marca).toBe('Honda');
      expect(result.ano).toBe(2022);
      expect(result.cor).toBe('Prata');
    });

    it('should parse only provided filters', () => {
      
      const queryFilters: QueryFilters = {
        marca: 'Toyota',
      };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.marca).toBe('Toyota');
      expect(result.ano).toBeUndefined();
      expect(result.cor).toBeUndefined();
    });

    it('should handle empty query filters', () => {
      
      const queryFilters: QueryFilters = {};

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.marca).toBeUndefined();
      expect(result.ano).toBeUndefined();
      expect(result.cor).toBeUndefined();
    });

    it('should parse valid year strings to numbers', () => {
      
      const queryFilters: QueryFilters = { ano: '2021' };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.ano).toBe(2021);
      expect(typeof result.ano).toBe('number');
    });

    it('should handle invalid year strings', () => {
      
      const queryFilters: QueryFilters = { ano: 'invalid' };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.ano).toBeUndefined();
    });

    it('should handle year out of valid range', () => {
      
      const queryFilters: QueryFilters = { ano: '1800' }; 

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.ano).toBeUndefined();
    });

    it('should handle future year beyond limit', () => {
      
      const currentYear = new Date().getFullYear();
      const futureYear = (currentYear + 20).toString(); 

      const queryFilters: QueryFilters = { ano: futureYear };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.ano).toBeUndefined();
    });

    it('should trim whitespace from string filters', () => {
      
      const queryFilters: QueryFilters = {
        marca: '  Honda  ',
        cor: '  Prata  ',
      };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.marca).toBe('Honda');
      expect(result.cor).toBe('Prata');
    });

    it('should handle empty string filters', () => {
      
      const queryFilters: QueryFilters = {
        marca: '',
        ano: '2022',
        cor: '   ',
      };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.marca).toBeUndefined();
      expect(result.ano).toBe(2022);
      expect(result.cor).toBeUndefined();
    });

    it('should handle null and undefined filters', () => {
      
      const queryFilters: QueryFilters = {
        marca: undefined,
        ano: null as any,
        cor: 'Azul',
      };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.marca).toBeUndefined();
      expect(result.ano).toBeUndefined();
      expect(result.cor).toBe('Azul');
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle current year correctly', () => {
      
      const currentYear = new Date().getFullYear();
      const queryFilters: QueryFilters = { ano: currentYear.toString() };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.ano).toBe(currentYear);
    });

    it('should handle next year correctly', () => {
      
      const nextYear = new Date().getFullYear() + 1;
      const queryFilters: QueryFilters = { ano: nextYear.toString() };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.ano).toBe(nextYear);
    });

    it('should handle year 1900 (boundary)', () => {
      
      const queryFilters: QueryFilters = { ano: '1900' };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.ano).toBe(1900);
    });

    it('should handle year 1899 (below boundary)', () => {
      
      const queryFilters: QueryFilters = { ano: '1899' };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.ano).toBeUndefined();
    });

    it('should handle floating point year strings', () => {
      
      const queryFilters: QueryFilters = { ano: '2022.5' };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.ano).toBe(2022); 
    });

    it('should handle special characters in text filters', () => {
      
      const queryFilters: QueryFilters = {
        marca: 'Mercedes-Benz',
        cor: 'Azul-Marinho',
      };

      
      const result = service.parseQueryFilters(queryFilters);

      
      expect(result.marca).toBe('Mercedes-Benz');
      expect(result.cor).toBe('Azul-Marinho');
    });
  });

  describe('integration with VehicleFilters', () => {
    it('should work correctly with VehicleFilters.create', () => {
      
      const queryFilters: QueryFilters = {
        marca: 'Ford',
        ano: '2020',
        cor: 'Preto',
      };

      
      const parsedFilters = service.parseQueryFilters(queryFilters);
      const vehicleFilters = VehicleFilters.create(
        parsedFilters.marca,
        parsedFilters.ano,
        parsedFilters.cor
      );
      const whereCondition = service.buildWhereCondition(vehicleFilters);

      
      expect(whereCondition.marca._value).toBe('%Ford%');
      expect(whereCondition.ano).toBe(2020);
      expect(whereCondition.cor._value).toBe('%Preto%');
    });

    it('should handle hasFilters() method correctly', () => {
      
      const emptyQuery: QueryFilters = {};
      const filledQuery: QueryFilters = { marca: 'Honda' };

      
      const emptyFilters = service.parseQueryFilters(emptyQuery);
      const filledFilters = service.parseQueryFilters(filledQuery);
      
      const emptyVehicleFilters = VehicleFilters.create(
        emptyFilters.marca,
        emptyFilters.ano,
        emptyFilters.cor
      );
      const filledVehicleFilters = VehicleFilters.create(
        filledFilters.marca,
        filledFilters.ano,
        filledFilters.cor
      );

      
      expect(emptyVehicleFilters.hasFilters()).toBe(false);
      expect(filledVehicleFilters.hasFilters()).toBe(true);
    });
  });
});
