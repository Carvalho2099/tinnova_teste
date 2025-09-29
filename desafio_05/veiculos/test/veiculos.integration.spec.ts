import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as request from 'supertest';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppModule } from '../src/app.module';
import { Veiculo } from '../src/veiculos/entities/veiculo.entity';

describe('Veículos Integration Tests', () => {
  let app: INestApplication;
  let veiculoRepository: Repository<Veiculo>;
  let testServer: any;

  
  const mockVeiculos = [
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
    {
      veiculo: 'Focus',
      marca: 'Ford',
      ano: 2019,
      cor: 'Vermelho',
      descricao: 'Hatch esportivo',
      vendido: false,
    },
  ];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      exceptionFactory: (errors) => {
        const messages = errors.map(error => {
          return Object.values(error.constraints || {}).join('; ');
        });
        return {
          statusCode: 400,
          message: messages,
          error: 'Bad Request'
        };
      }
    }));

    await app.init();
    testServer = app.getHttpServer();
    
    
    veiculoRepository = moduleFixture.get<Repository<Veiculo>>(getRepositoryToken(Veiculo));
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    
    await veiculoRepository.clear();
  });

  describe('POST /veiculos', () => {
    it('should create a new vehicle successfully', async () => {
      const newVeiculo = mockVeiculos[0];

      const response = await request(testServer)
        .post('/veiculos')
        .send(newVeiculo)
        .expect(201);

      
      expect(response.body).toMatchObject({
        id: expect.any(Number),
        veiculo: newVeiculo.veiculo,
        marca: newVeiculo.marca,
        ano: newVeiculo.ano,
        cor: newVeiculo.cor,
        descricao: newVeiculo.descricao,
        vendido: newVeiculo.vendido,
        created: expect.any(String),
        updated: expect.any(String),
      });

      
      const savedVeiculo = await veiculoRepository.findOne({ 
        where: { id: response.body.id } 
      });
      expect(savedVeiculo).toBeDefined();
      expect(savedVeiculo?.veiculo).toBe(newVeiculo.veiculo);
    });

    it('should validate required fields', async () => {
      const invalidVeiculo = {
        veiculo: '', 
        marca: 'Honda',
        ano: 2022,
        cor: 'Prata',
      };

      const response = await request(testServer)
        .post('/veiculos')
        .send(invalidVeiculo)
        .expect(400);

      
      expect(response.body).toBeDefined();
      expect(response.body.message || response.body.error).toBeDefined();
    });

    it('should validate invalid brand', async () => {
      const invalidBrand = {
        veiculo: 'Model S',
        marca: 'Tesla', 
        ano: 2022,
        cor: 'Vermelho',
      };

      await request(testServer)
        .post('/veiculos')
        .send(invalidBrand)
        .expect(400);
    });

    it('should validate invalid year', async () => {
      const invalidYear = {
        veiculo: 'Civic',
        marca: 'Honda',
        ano: 1800, 
        cor: 'Prata',
      };

      await request(testServer)
        .post('/veiculos')
        .send(invalidYear)
        .expect(400);
    });

    it('should set default values correctly', async () => {
      const minimalVeiculo = {
        veiculo: 'Civic',
        marca: 'Honda',
        ano: 2022,
        cor: 'Prata',
        
      };

      const response = await request(testServer)
        .post('/veiculos')
        .send(minimalVeiculo)
        .expect(201);

      expect(response.body.vendido).toBe(false);
    });
  });

  describe('GET /veiculos', () => {
    beforeEach(async () => {
      
      for (const veiculo of mockVeiculos) {
        await veiculoRepository.save(veiculo);
      }
    });

    it('should return all vehicles with statistics', async () => {
      const response = await request(testServer)
        .get('/veiculos')
        .expect(200);

      
      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('statistics');
      expect(response.body).toHaveProperty('meta');

      
      expect(response.body.data).toHaveLength(4);
      expect(response.body.data[0]).toMatchObject({
        id: expect.any(Number),
        veiculo: expect.any(String),
        marca: expect.any(String),
        ano: expect.any(Number),
        cor: expect.any(String),
        vendido: expect.any(Boolean),
        created: expect.any(String),
        updated: expect.any(String),
      });

      
      expect(response.body.statistics).toMatchObject({
        total: 4,
        naoVendidos: 3, 
        distribuicaoPorDecada: expect.any(Object),
        distribuicaoPorFabricante: expect.any(Object),
        ultimosRegistros: expect.any(Array),
      });

      
      expect(response.body.statistics.distribuicaoPorFabricante).toHaveProperty('Honda', 1);
      expect(response.body.statistics.distribuicaoPorFabricante).toHaveProperty('Toyota', 1);
      expect(response.body.statistics.distribuicaoPorFabricante).toHaveProperty('Volkswagen', 1);
      expect(response.body.statistics.distribuicaoPorFabricante).toHaveProperty('Ford', 1);
    });

    it('should filter vehicles by brand', async () => {
      const response = await request(testServer)
        .get('/veiculos?marca=Honda')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].marca).toBe('Honda');
      
      
      expect(response.body.statistics.total).toBe(4);
    });

    it('should filter vehicles by year', async () => {
      const response = await request(testServer)
        .get('/veiculos?ano=2021')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].ano).toBe(2021);
      expect(response.body.data[0].marca).toBe('Toyota');
    });

    it('should filter vehicles by color', async () => {
      const response = await request(testServer)
        .get('/veiculos?cor=Branco')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].cor).toBe('Branco');
    });

    it('should apply multiple filters', async () => {
      const response = await request(testServer)
        .get('/veiculos?marca=Honda&ano=2022')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].marca).toBe('Honda');
      expect(response.body.data[0].ano).toBe(2022);
    });

    it('should return empty results for non-matching filters', async () => {
      const response = await request(testServer)
        .get('/veiculos?marca=BMW') 
        .expect(200);

      expect(response.body.data).toHaveLength(0);
      
      expect(response.body.statistics.total).toBe(4);
    });

    it('should handle invalid filter parameters gracefully', async () => {
      const response = await request(testServer)
        .get('/veiculos?ano=invalid')
        .expect(200);

      
      expect(response.body.data).toHaveLength(4);
    });
  });

  describe('GET /veiculos/:id', () => {
    let veiculoId: number;

    beforeEach(async () => {
      const saved = await veiculoRepository.save(mockVeiculos[0]);
      veiculoId = saved.id;
    });

    it('should return specific vehicle by id', async () => {
      const response = await request(testServer)
        .get(`/veiculos/${veiculoId}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: veiculoId,
        veiculo: mockVeiculos[0].veiculo,
        marca: mockVeiculos[0].marca,
        ano: mockVeiculos[0].ano,
        cor: mockVeiculos[0].cor,
        descricao: mockVeiculos[0].descricao,
        vendido: mockVeiculos[0].vendido,
      });
    });

    it('should return 404 for non-existent vehicle', async () => {
      const response = await request(testServer)
        .get('/veiculos/999')
        .expect(404);

      expect(response.body.message).toContain('não encontrado');
    });

    it('should handle invalid id parameter', async () => {
      
      
      await request(testServer)
        .get('/veiculos/abc123')
        .expect(400);
    });
  });

  describe('PUT /veiculos/:id', () => {
    let veiculoId: number;

    beforeEach(async () => {
      const saved = await veiculoRepository.save(mockVeiculos[0]);
      veiculoId = saved.id;
    });

    it('should replace vehicle completely', async () => {
      const replacementData = {
        veiculo: 'Civic Turbo',
        marca: 'Honda',
        ano: 2023,
        cor: 'Preto',
        descricao: 'Sedan esportivo turbo',
        vendido: true,
      };

      const response = await request(testServer)
        .put(`/veiculos/${veiculoId}`)
        .send(replacementData)
        .expect(200);

      
      expect(response.body).toMatchObject({
        id: veiculoId,
        ...replacementData,
      });

      
      const updatedVeiculo = await veiculoRepository.findOne({ 
        where: { id: veiculoId } 
      });
      expect(updatedVeiculo?.veiculo).toBe('Civic Turbo');
      expect(updatedVeiculo?.vendido).toBe(true);
      expect(updatedVeiculo?.created).toBeDefined(); 
    });

    it('should return 404 for non-existent vehicle', async () => {
      const replacementData = {
        veiculo: 'Test',
        marca: 'Honda',
        ano: 2022,
        cor: 'Azul',
      };

      await request(testServer)
        .put('/veiculos/999')
        .send(replacementData)
        .expect(404);
    });

    it('should validate replacement data', async () => {
      const invalidData = {
        veiculo: 'Test',
        marca: 'InvalidBrand', 
        ano: 2022,
        cor: 'Azul',
      };

      await request(testServer)
        .put(`/veiculos/${veiculoId}`)
        .send(invalidData)
        .expect(400);
    });
  });

  describe('PATCH /veiculos/:id', () => {
    let veiculoId: number;
    let originalVeiculo: Veiculo;

    beforeEach(async () => {
      originalVeiculo = await veiculoRepository.save(mockVeiculos[0]);
      veiculoId = originalVeiculo.id;
    });

    it('should update vehicle partially', async () => {
      const updateData = {
        vendido: true,
        descricao: 'Vendido! Excelente estado.',
      };

      const response = await request(testServer)
        .patch(`/veiculos/${veiculoId}`)
        .send(updateData)
        .expect(200);

      
      expect(response.body).toMatchObject({
        id: veiculoId,
        veiculo: originalVeiculo.veiculo, 
        marca: originalVeiculo.marca, 
        ano: originalVeiculo.ano, 
        cor: originalVeiculo.cor, 
        vendido: true, 
        descricao: 'Vendido! Excelente estado.', 
      });

      
      const updatedVeiculo = await veiculoRepository.findOne({ 
        where: { id: veiculoId } 
      });
      expect(updatedVeiculo?.vendido).toBe(true);
      expect(updatedVeiculo?.veiculo).toBe(originalVeiculo.veiculo); 
    });

    it('should update only provided fields', async () => {
      const updateData = { vendido: true };

      const response = await request(testServer)
        .patch(`/veiculos/${veiculoId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.vendido).toBe(true);
      expect(response.body.descricao).toBe(originalVeiculo.descricao); 
    });

    it('should return 404 for non-existent vehicle', async () => {
      const updateData = { vendido: true };

      await request(testServer)
        .patch('/veiculos/999')
        .send(updateData)
        .expect(404);
    });

    it('should validate update data', async () => {
      const invalidData = {
        ano: 1800, 
      };

      await request(testServer)
        .patch(`/veiculos/${veiculoId}`)
        .send(invalidData)
        .expect(400);
    });
  });

  describe('DELETE /veiculos/:id', () => {
    let veiculoId: number;

    beforeEach(async () => {
      const saved = await veiculoRepository.save(mockVeiculos[0]);
      veiculoId = saved.id;
    });

    it('should delete vehicle successfully', async () => {
      const response = await request(testServer)
        .delete(`/veiculos/${veiculoId}`)
        .expect(200);

      expect(response.body).toMatchObject({
        message: expect.stringContaining('removido com sucesso'),
      });

      
      const deletedVeiculo = await veiculoRepository.findOne({ 
        where: { id: veiculoId } 
      });
      expect(deletedVeiculo).toBeNull();
    });

    it('should return 404 for non-existent vehicle', async () => {
      await request(testServer)
        .delete('/veiculos/999')
        .expect(404);
    });

    it('should handle multiple deletions correctly', async () => {
      
      const anotherVeiculo = await veiculoRepository.save(mockVeiculos[1]);

      
      await request(testServer)
        .delete(`/veiculos/${veiculoId}`)
        .expect(200);

      
      const remainingVeiculo = await veiculoRepository.findOne({ 
        where: { id: anotherVeiculo.id } 
      });
      expect(remainingVeiculo).toBeDefined();

      
      await request(testServer)
        .delete(`/veiculos/${anotherVeiculo.id}`)
        .expect(200);

      
      const count = await veiculoRepository.count();
      expect(count).toBe(0);
    });
  });

  describe('Statistics Integration', () => {
    beforeEach(async () => {
      
      const testData = [
        { veiculo: 'Civic', marca: 'Honda', ano: 2022, cor: 'Prata', vendido: false },
        { veiculo: 'Accord', marca: 'Honda', ano: 2021, cor: 'Preto', vendido: true },
        { veiculo: 'Corolla', marca: 'Toyota', ano: 2020, cor: 'Branco', vendido: false },
        { veiculo: 'Prius', marca: 'Toyota', ano: 2019, cor: 'Azul', vendido: false },
        { veiculo: 'Golf', marca: 'Volkswagen', ano: 2018, cor: 'Vermelho', vendido: true },
        { veiculo: 'Polo', marca: 'Volkswagen', ano: 2015, cor: 'Cinza', vendido: false },
      ];

      for (const veiculo of testData) {
        await veiculoRepository.save(veiculo);
      }
    });

    it('should calculate statistics correctly with real data', async () => {
      const response = await request(testServer)
        .get('/veiculos')
        .expect(200);

      const stats = response.body.statistics;

      expect(stats.total).toBe(6);
      expect(stats.naoVendidos).toBe(4); 
      
      
      expect(stats.distribuicaoPorFabricante.Honda).toBe(2);
      expect(stats.distribuicaoPorFabricante.Toyota).toBe(2);
      expect(stats.distribuicaoPorFabricante.Volkswagen).toBe(2);

      
      expect(stats.distribuicaoPorDecada['2010']).toBe(3); 
      expect(stats.distribuicaoPorDecada['2020']).toBe(3); 
    });

    it('should maintain statistics consistency when filtering', async () => {
      
      const filteredResponse = await request(testServer)
        .get('/veiculos?marca=Honda')
        .expect(200);

      
      expect(filteredResponse.body.data).toHaveLength(2);
      
      
      expect(filteredResponse.body.statistics.total).toBe(6);
      expect(filteredResponse.body.statistics.distribuicaoPorFabricante.Honda).toBe(2);
      expect(filteredResponse.body.statistics.distribuicaoPorFabricante.Toyota).toBe(2);
    });
  });

  describe('Data Persistence Integration', () => {
    it('should persist data correctly across requests', async () => {
      
      const createResponse = await request(testServer)
        .post('/veiculos')
        .send(mockVeiculos[0])
        .expect(201);

      const veiculoId = createResponse.body.id;

      
      const getResponse = await request(testServer)
        .get(`/veiculos/${veiculoId}`)
        .expect(200);

      expect(getResponse.body.veiculo).toBe(mockVeiculos[0].veiculo);

      
      await request(testServer)
        .patch(`/veiculos/${veiculoId}`)
        .send({ vendido: true })
        .expect(200);

      
      const updatedResponse = await request(testServer)
        .get(`/veiculos/${veiculoId}`)
        .expect(200);

      expect(updatedResponse.body.vendido).toBe(true);

      
      const listResponse = await request(testServer)
        .get('/veiculos')
        .expect(200);

      const foundVeiculo = listResponse.body.data.find((v: any) => v.id === veiculoId);
      expect(foundVeiculo.vendido).toBe(true);
    });

    it('should handle concurrent operations correctly', async () => {
      
      const concurrentData = [
        { veiculo: 'ConcTest1', marca: 'Honda', ano: 2022, cor: 'Azul' },
        { veiculo: 'ConcTest2', marca: 'Toyota', ano: 2021, cor: 'Branco' },
        { veiculo: 'ConcTest3', marca: 'Ford', ano: 2020, cor: 'Preto' },
      ];

      const createPromises = concurrentData.map(veiculo =>
        request(testServer)
          .post('/veiculos')
          .send(veiculo)
          .expect(201)
      );

      const createResponses = await Promise.all(createPromises);
      const vehicleIds = createResponses.map(res => res.body.id);

      
      expect(vehicleIds).toHaveLength(3);
      expect(new Set(vehicleIds).size).toBe(3); 

      
      const listResponse = await request(testServer)
        .get('/veiculos')
        .expect(200);

      expect(listResponse.body.data.length).toBeGreaterThanOrEqual(3);
      expect(listResponse.body.statistics.total).toBeGreaterThanOrEqual(3);
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle database constraint violations', async () => {
      
      
      const duplicateData = {
        veiculo: 'Test Vehicle',
        marca: 'Honda',
        ano: 2022,
        cor: 'Azul',
      };

      
      await request(testServer)
        .post('/veiculos')
        .send(duplicateData)
        .expect(201);

      
      const secondResponse = await request(testServer)
        .post('/veiculos')
        .send(duplicateData);

      
      
      expect([201, 400, 409]).toContain(secondResponse.status);
    });

    it('should handle malformed JSON gracefully', async () => {
      await request(testServer)
        .post('/veiculos')
        .send('invalid json')
        .set('Content-Type', 'application/json')
        .expect(400);
    });

    it('should handle very large payloads', async () => {
      const largeVeiculo = {
        veiculo: 'A'.repeat(1000), 
        marca: 'Honda',
        ano: 2022,
        cor: 'Azul',
        descricao: 'B'.repeat(5000), 
      };

      
      const response = await request(testServer)
        .post('/veiculos')
        .send(largeVeiculo);

      
      expect([201, 400]).toContain(response.status);
    });
  });
});
