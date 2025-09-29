import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, IsOptional, IsBoolean, Min, Max } from 'class-validator';
import { IsMarcaValida } from '../validators/marca.validator';

export class CreateVeiculoDto {
  @ApiProperty({
    description: 'Nome/modelo do veículo',
    example: 'Civic',
  })
  @IsString()
  veiculo: string;

  @ApiProperty({
    description: 'Marca do veículo',
    example: 'Honda',
    enum: ['Honda', 'Ford', 'Toyota', 'Volkswagen', 'Chevrolet', 'Nissan', 'Hyundai', 'Fiat', 'Renault', 'Peugeot', 'Citroën', 'BMW', 'Mercedes-Benz', 'Audi', 'Jeep', 'Mitsubishi', 'Subaru', 'Kia', 'Mazda', 'Volvo'],
  })
  @IsString()
  @IsMarcaValida({ message: 'Marca deve ter grafia correta e estar na lista de marcas aceitas' })
  marca: string;

  @ApiProperty({
    description: 'Ano de fabricação do veículo',
    example: 2020,
    minimum: 1900,
    maximum: 2030,
  })
  @IsInt()
  @Min(1900)
  @Max(2030)
  ano: number;

  @ApiProperty({
    description: 'Cor do veículo',
    example: 'Prata',
  })
  @IsString()
  cor: string;

  @ApiProperty({
    description: 'Descrição detalhada do veículo',
    example: 'Sedan 4 portas, automático, completo',
    required: false,
  })
  @IsOptional()
  @IsString()
  descricao?: string;

  @ApiProperty({
    description: 'Status de venda do veículo',
    example: false,
    required: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  vendido?: boolean = false;
}
