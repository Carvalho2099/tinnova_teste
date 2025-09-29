import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VeiculosModule } from './veiculos/veiculos.module';
import { Veiculo } from './veiculos/entities/veiculo.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env.DATABASE_PATH || '/app/data/database.sqlite',
      entities: [Veiculo],
      synchronize: true,
      logging: process.env.NODE_ENV === 'development',
    }),
    VeiculosModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
