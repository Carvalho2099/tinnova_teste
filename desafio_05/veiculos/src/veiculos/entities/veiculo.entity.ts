import { ApiProperty } from '@nestjs/swagger';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('veiculos')
export class Veiculo {
  @ApiProperty({
    description: 'ID único do veículo',
    example: 1,
  })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({
    description: 'Nome/modelo do veículo',
    example: 'Civic',
  })
  @Column({ type: 'varchar', length: 100, nullable: false })
  veiculo: string;

  @ApiProperty({
    description: 'Marca do veículo',
    example: 'Honda',
  })
  @Column({ type: 'varchar', length: 50, nullable: false })
  marca: string;

  @ApiProperty({
    description: 'Ano de fabricação do veículo',
    example: 2020,
  })
  @Column({ type: 'integer', nullable: false })
  ano: number;

  @ApiProperty({
    description: 'Cor do veículo',
    example: 'Prata',
  })
  @Column({ type: 'varchar', length: 30, nullable: false })
  cor: string;

  @ApiProperty({
    description: 'Descrição detalhada do veículo',
    example: 'Sedan 4 portas, automático, completo',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  descricao?: string;

  @ApiProperty({
    description: 'Status de venda do veículo',
    example: false,
  })
  @Column({ type: 'boolean', default: false })
  vendido: boolean;

  @ApiProperty({
    description: 'Data de criação do registro',
    example: '2024-01-15T10:30:00Z',
  })
  @CreateDateColumn()
  created: Date;

  @ApiProperty({
    description: 'Data da última atualização do registro',
    example: '2024-01-20T14:45:00Z',
  })
  @UpdateDateColumn()
  updated: Date;
}
