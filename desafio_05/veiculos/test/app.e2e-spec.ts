import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { Veiculo } from '../src/veiculos/entities/veiculo.entity';

describe('Veículos API - End-to-End Tests', () => {
  let app: INestApplication;
  let testServer: any;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
    .overrideModule(TypeOrmModule.forRoot({
      type: 'sqlite',
      database: ':memory:',
      entities: [Veiculo],
      synchronize: true,
      logging: false,
    }))
    .compile();

    app = moduleFixture.createNestApplication();
    
    
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }));

    await app.init();
    testServer = app.getHttpServer();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Complete User Journeys', () => {
    it('should handle complete CRUD lifecycle', async () => {
      
      let response = await request(testServer)
        .get('/veiculos')
        .expect(200);

      expect(response.body.data).toHaveLength(0);
      expect(response.body.statistics.total).toBe(0);

      
      const veiculo1 = {
        veiculo: 'Civic',
        marca: 'Honda',
        ano: 2022,
        cor: 'Prata',
        descricao: 'Sedan executivo',
        vendido: false,
      };

      const created1 = await request(testServer)
        .post('/veiculos')
        .send(veiculo1)
        .expect(201);

      expect(created1.body.id).toBeDefined();
      expect(created1.body.veiculo).toBe(veiculo1.veiculo);

      
      const veiculo2 = {
        veiculo: 'Corolla',
        marca: 'Toyota',
        ano: 2021,
        cor: 'Branco',
        descricao: 'Sedan confiável',
        vendido: false,
      };

      const created2 = await request(testServer)
        .post('/veiculos')
        .send(veiculo2)
        .expect(201);

      
      response = await request(testServer)
        .get('/veiculos')
        .expect(200);

      expect(response.body.data).toHaveLength(2);
      expect(response.body.statistics.total).toBe(2);
      expect(response.body.statistics.naoVendidos).toBe(2);
      expect(response.body.statistics.distribuicaoPorFabricante.Honda).toBe(1);
      expect(response.body.statistics.distribuicaoPorFabricante.Toyota).toBe(1);

      
      const getResponse = await request(testServer)
        .get(`/veiculos/${created1.body.id}`)
        .expect(200);

      expect(getResponse.body.veiculo).toBe(veiculo1.veiculo);

      
      const patchResponse = await request(testServer)
        .patch(`/veiculos/${created1.body.id}`)
        .send({ vendido: true, descricao: 'Vendido! Excelente estado.' })
        .expect(200);

      expect(patchResponse.body.vendido).toBe(true);
      expect(patchResponse.body.descricao).toBe('Vendido! Excelente estado.');
      expect(patchResponse.body.veiculo).toBe(veiculo1.veiculo); 

      
      const replacementData = {
        veiculo: 'Civic Touring',
        marca: 'Honda',
        ano: 2023,
        cor: 'Preto',
        descricao: 'Versão top de linha',
        vendido: true,
      };

      const putResponse = await request(testServer)
        .put(`/veiculos/${created2.body.id}`)
        .send(replacementData)
        .expect(200);

      expect(putResponse.body.veiculo).toBe('Civic Touring');
      expect(putResponse.body.ano).toBe(2023);

      
      response = await request(testServer)
        .get('/veiculos')
        .expect(200);

      expect(response.body.statistics.total).toBe(2);
      expect(response.body.statistics.naoVendidos).toBe(0); 

      
      const filteredResponse = await request(testServer)
        .get('/veiculos?marca=Honda')
        .expect(200);

      expect(filteredResponse.body.data).toHaveLength(2); 
      expect(filteredResponse.body.statistics.total).toBe(2); 

      
      await request(testServer)
        .delete(`/veiculos/${created1.body.id}`)
        .expect(200);

      
      await request(testServer)
        .get(`/veiculos/${created1.body.id}`)
        .expect(404);

      
      response = await request(testServer)
        .get('/veiculos')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.statistics.total).toBe(1);
      expect(response.body.data[0].id).toBe(created2.body.id);
    });

    it('should handle filtering and statistics scenario', async () => {
      
      const testData = [
        { veiculo: 'Civic', marca: 'Honda', ano: 2022, cor: 'Prata', vendido: false },
        { veiculo: 'Accord', marca: 'Honda', ano: 2021, cor: 'Preto', vendido: true },
        { veiculo: 'Corolla', marca: 'Toyota', ano: 2020, cor: 'Branco', vendido: false },
        { veiculo: 'Camry', marca: 'Toyota', ano: 2019, cor: 'Azul', vendido: false },
        { veiculo: 'Golf', marca: 'Volkswagen', ano: 2018, cor: 'Vermelho', vendido: true },
        { veiculo: 'Polo', marca: 'Volkswagen', ano: 2017, cor: 'Cinza', vendido: false },
      ];

      
      const createdIds = [];
      for (const veiculo of testData) {
        const response = await request(testServer)
          .post('/veiculos')
          .send(veiculo)
          .expect(201);
        createdIds.push(response.body.id);
      }

      
      let response = await request(testServer)
        .get('/veiculos?marca=Honda')
        .expect(200);
      expect(response.body.data).toHaveLength(2);

      response = await request(testServer)
        .get('/veiculos?ano=2020')
        .expect(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].marca).toBe('Toyota');

      response = await request(testServer)
        .get('/veiculos?cor=Branco')
        .expect(200);
      expect(response.body.data).toHaveLength(1);

      
      response = await request(testServer)
        .get('/veiculos?marca=Toyota&ano=2019')
        .expect(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].veiculo).toBe('Camry');

      
      response = await request(testServer)
        .get('/veiculos')
        .expect(200);

      expect(response.body.statistics.total).toBe(6);
      expect(response.body.statistics.naoVendidos).toBe(4); 
      expect(response.body.statistics.distribuicaoPorFabricante.Honda).toBe(2);
      expect(response.body.statistics.distribuicaoPorFabricante.Toyota).toBe(2);
      expect(response.body.statistics.distribuicaoPorFabricante.Volkswagen).toBe(2);

      
      response = await request(testServer)
        .get('/veiculos?marca=Honda')
        .expect(200);
      expect(response.body.data).toHaveLength(2); 
      expect(response.body.statistics.total).toBe(6); 
    });

    it('should handle error scenarios gracefully', async () => {
      
      const validVeiculo = {
        veiculo: 'Test Vehicle',
        marca: 'Honda',
        ano: 2022,
        cor: 'Azul',
      };

      const created = await request(testServer)
        .post('/veiculos')
        .send(validVeiculo)
        .expect(201);

      
      
      
      await request(testServer)
        .get('/veiculos/999')
        .expect(404);

      await request(testServer)
        .put('/veiculos/999')
        .send(validVeiculo)
        .expect(404);

      await request(testServer)
        .patch('/veiculos/999')
        .send({ vendido: true })
        .expect(404);

      await request(testServer)
        .delete('/veiculos/999')
        .expect(404);

      
      await request(testServer)
        .post('/veiculos')
        .send({
          veiculo: '', 
          marca: 'Honda',
          ano: 2022,
          cor: 'Azul',
        })
        .expect(400);

      await request(testServer)
        .post('/veiculos')
        .send({
          veiculo: 'Test',
          marca: 'Tesla', 
          ano: 2022,
          cor: 'Azul',
        })
        .expect(400);

      await request(testServer)
        .post('/veiculos')
        .send({
          veiculo: 'Test',
          marca: 'Honda',
          ano: 1800, 
          cor: 'Azul',
        })
        .expect(400);

      
      await request(testServer)
        .put(`/veiculos/${created.body.id}`)
        .send({
          veiculo: 'Test',
          marca: 'InvalidBrand', 
          ano: 2022,
          cor: 'Azul',
        })
        .expect(400);

      
      await request(testServer)
        .patch(`/veiculos/${created.body.id}`)
        .send({ ano: 1500 }) 
        .expect(400);

      
      await request(testServer)
        .post('/veiculos')
        .send('invalid json')
        .set('Content-Type', 'application/json')
        .expect(400);

      
      await request(testServer)
        .post('/veiculos')
        .send({
          veiculo: 'Test',
          marca: 'Honda',
          ano: 2022,
          cor: 'Azul',
          campoExtra: 'não permitido', 
        })
        .expect(400);

      
      await request(testServer)
        .get(`/veiculos/${created.body.id}`)
        .expect(200);
    });

    it('should handle concurrent operations safely', async () => {
      const vehicleData = {
        veiculo: 'Concurrent Test',
        marca: 'Honda',
        ano: 2022,
        cor: 'Azul',
      };

      
      const createPromises = Array(5).fill(null).map(() =>
        request(testServer)
          .post('/veiculos')
          .send({ ...vehicleData, veiculo: `Test ${Math.random()}` })
          .expect(201)
      );

      const createResponses = await Promise.all(createPromises);
      const vehicleIds = createResponses.map(res => res.body.id);

      
      expect(vehicleIds).toHaveLength(5);
      expect(new Set(vehicleIds).size).toBe(5);

      
      const updatePromises = vehicleIds.map(id =>
        request(testServer)
          .patch(`/veiculos/${id}`)
          .send({ vendido: true })
          .expect(200)
      );

      const updateResponses = await Promise.all(updatePromises);
      
      
      updateResponses.forEach(res => {
        expect(res.body.vendido).toBe(true);
      });

      
      const finalResponse = await request(testServer)
        .get('/veiculos')
        .expect(200);

      const allVendidos = finalResponse.body.data.every((v: any) => v.vendido === true);
      expect(allVendidos).toBe(true);
    });
  });

  describe('API Documentation and Contract Tests', () => {
    it('should return consistent response structures', async () => {
      const veiculo = {
        veiculo: 'Contract Test',
        marca: 'Honda',
        ano: 2022,
        cor: 'Verde',
        descricao: 'Test vehicle',
        vendido: false,
      };

      
      const created = await request(testServer)
        .post('/veiculos')
        .send(veiculo)
        .expect(201);

      expect(created.body).toMatchObject({
        id: expect.any(Number),
        veiculo: expect.any(String),
        marca: expect.any(String),
        ano: expect.any(Number),
        cor: expect.any(String),
        descricao: expect.any(String),
        vendido: expect.any(Boolean),
        created: expect.any(String),
        updated: expect.any(String),
      });

      
      const single = await request(testServer)
        .get(`/veiculos/${created.body.id}`)
        .expect(200);

      expect(single.body).toMatchObject(created.body);

      
      const list = await request(testServer)
        .get('/veiculos')
        .expect(200);

      expect(list.body).toMatchObject({
        data: expect.any(Array),
        statistics: {
          total: expect.any(Number),
          naoVendidos: expect.any(Number),
          distribuicaoPorDecada: expect.any(Object),
          distribuicaoPorFabricante: expect.any(Object),
          ultimosRegistros: expect.any(Array),
        },
        meta: {
          totalPages: expect.any(Number),
          currentPage: expect.any(Number),
          itemsPerPage: expect.any(Number),
          generatedAt: expect.any(String),
        },
      });

      
      const updated = await request(testServer)
        .patch(`/veiculos/${created.body.id}`)
        .send({ vendido: true })
        .expect(200);

      expect(updated.body).toMatchObject(created.body);

      
      const deleted = await request(testServer)
        .delete(`/veiculos/${created.body.id}`)
        .expect(200);

      expect(deleted.body).toMatchObject({
        message: expect.stringContaining('removido com sucesso'),
      });
    });

    it('should handle all documented HTTP methods', async () => {
      
      await request(testServer)
        .options('/veiculos')
        .expect(404); 

      
      const response = await request(testServer)
        .get('/veiculos')
        .expect(200);

      expect(response.headers['content-type']).toContain('application/json');
    });
  });
});
