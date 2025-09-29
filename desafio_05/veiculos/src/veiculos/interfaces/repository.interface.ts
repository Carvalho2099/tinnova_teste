import { Veiculo } from '../entities/veiculo.entity';
import { CreateVeiculoDto } from '../dto/create-veiculo.dto';
import { UpdateVeiculoDto } from '../dto/update-veiculo.dto';

export interface IVeiculosRepository {
  create(createVeiculoDto: CreateVeiculoDto): Promise<Veiculo>;
  findAll(whereCondition?: any): Promise<Veiculo[]>;
  findById(id: number): Promise<Veiculo | null>;
  update(veiculo: Veiculo): Promise<Veiculo>;
  remove(veiculo: Veiculo): Promise<void>;
}
