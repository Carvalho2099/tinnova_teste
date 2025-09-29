import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Veiculo } from '../entities/veiculo.entity';
import { CreateVeiculoDto } from '../dto/create-veiculo.dto';
import { IVeiculosRepository } from '../interfaces/repository.interface';

@Injectable()
export class VeiculosRepository implements IVeiculosRepository {
  
  constructor(
    @InjectRepository(Veiculo)
    private readonly typeormRepository: Repository<Veiculo>,
  ) {}

  async create(createVeiculoDto: CreateVeiculoDto): Promise<Veiculo> {
    const veiculo = this.typeormRepository.create({
      ...createVeiculoDto,
      vendido: createVeiculoDto.vendido ?? false,
    });
    
    return await this.typeormRepository.save(veiculo);
  }

  async findAll(whereCondition?: any): Promise<Veiculo[]> {
    return await this.typeormRepository.find({
      where: this.hasConditions(whereCondition) ? whereCondition : {},
      order: { created: 'DESC' },
    });
  }

  async findById(id: number): Promise<Veiculo | null> {
    return await this.typeormRepository.findOne({ where: { id } });
  }

  async update(veiculo: Veiculo): Promise<Veiculo> {
    return await this.typeormRepository.save(veiculo);
  }

  async remove(veiculo: Veiculo): Promise<void> {
    await this.typeormRepository.remove(veiculo);
  }

  private hasConditions(whereCondition?: any): boolean {
    return whereCondition && Object.keys(whereCondition).length > 0;
  }
}
