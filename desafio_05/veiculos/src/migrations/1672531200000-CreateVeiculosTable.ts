import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateVeiculosTable1672531200000 implements MigrationInterface {
  name = 'CreateVeiculosTable1672531200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'veiculos',
        columns: [
          {
            name: 'id',
            type: 'integer',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'veiculo',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          {
            name: 'marca',
            type: 'varchar',
            length: '50',
            isNullable: false,
          },
          {
            name: 'ano',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'cor',
            type: 'varchar',
            length: '30',
            isNullable: false,
          },
          {
            name: 'descricao',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'vendido',
            type: 'boolean',
            default: false,
            isNullable: false,
          },
          {
            name: 'created',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'updated',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('veiculos');
  }
}
