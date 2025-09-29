import { ApiProperty } from '@nestjs/swagger';
import { Veiculo } from '../entities/veiculo.entity';

class StatisticsDto {
  @ApiProperty({
    description: 'Número total de veículos na base',
    example: 25,
  })
  total: number;

  @ApiProperty({
    description: 'Quantidade de veículos não vendidos na base',
    example: 15,
  })
  naoVendidos: number;

  @ApiProperty({
    description: 'Distribuição de veículos por década de fabricação',
    example: { '1990': 15, '2000': 31, '2010': 8 },
    type: 'object',
    additionalProperties: {
      type: 'number'
    }
  })
  distribuicaoPorDecada: Record<string, number>;

  @ApiProperty({
    description: 'Distribuição de veículos por fabricante',
    example: { 'Ford': 14, 'Honda': 8, 'Toyota': 11 },
    type: 'object',
    additionalProperties: {
      type: 'number'
    }
  })
  distribuicaoPorFabricante: Record<string, number>;

  @ApiProperty({
    description: 'Carros registrados durante a última semana',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: { type: 'number', example: 1 },
        veiculo: { type: 'string', example: 'Civic' },
        marca: { type: 'string', example: 'Honda' },
        created: { type: 'string', format: 'date-time', example: '2024-01-15T10:30:00Z' }
      }
    }
  })
  ultimosRegistros: Array<{
    id: number;
    veiculo: string;
    marca: string;
    created: Date;
  }>;
}

class MetaDto {
  @ApiProperty({
    description: 'Número total de páginas',
    example: 1,
  })
  totalPages: number;

  @ApiProperty({
    description: 'Página atual',
    example: 1,
  })
  currentPage: number;

  @ApiProperty({
    description: 'Items por página',
    example: 10,
  })
  itemsPerPage: number;

  @ApiProperty({
    description: 'Timestamp de quando a resposta foi gerada',
    example: '2024-01-20T15:30:00.000Z',
  })
  generatedAt: string;
}

export class VeiculosResponseDto {
  @ApiProperty({
    description: 'Lista de veículos',
    type: [Veiculo],
  })
  data: Veiculo[];

  @ApiProperty({
    description: 'Estatísticas dos veículos',
    type: StatisticsDto,
  })
  statistics: StatisticsDto;

  @ApiProperty({
    description: 'Metadados da resposta',
    type: MetaDto,
  })
  meta: MetaDto;
}
