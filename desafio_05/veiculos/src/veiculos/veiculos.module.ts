import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Veiculo } from './entities/veiculo.entity';
import { VeiculosService } from './services/veiculos.service';
import { StatisticsService } from './services/statistics.service';
import { FilterService } from './services/filter.service';
import { VeiculosRepository } from './repositories/veiculos.repository';
import { VeiculosController } from './controllers/veiculos.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Veiculo])],
  controllers: [VeiculosController],
  providers: [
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
})
export class VeiculosModule {}
