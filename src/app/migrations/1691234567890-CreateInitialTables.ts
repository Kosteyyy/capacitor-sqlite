// src/app/migrations/1691234567890-CreateInitialTables.ts
import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateInitialTables1691234567890 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Создание таблицы users
    await queryRunner.createTable(new Table({
      name: 'users',
      columns: [
        {
          name: 'id',
          type: 'integer',
          isPrimary: true,
          isGenerated: true,
          generationStrategy: 'increment'
        },
        {
          name: 'name',
          type: 'text',
          isNullable: false
        },
        {
          name: 'email',
          type: 'text',
          isNullable: false
        },
        {
          name: 'sync_status',
          type: 'integer',
          default: 0
        },
        {
          name: 'created_at',
          type: 'datetime',
          default: 'CURRENT_TIMESTAMP'
        }
      ]
    }));

    // Создание таблицы orders
    await queryRunner.createTable(new Table({
      name: 'orders',
      columns: [
        {
          name: 'id',
          type: 'integer',
          isPrimary: true,
          isGenerated: true,
          generationStrategy: 'increment'
        },
        {
          name: 'user_id',
          type: 'integer',
          isNullable: false
        },
        {
          name: 'product_name',
          type: 'text',
          isNullable: false
        },
        {
          name: 'quantity',
          type: 'integer',
          isNullable: false
        },
        {
          name: 'price',
          type: 'decimal',
          isNullable: false
        },
        {
          name: 'sync_status',
          type: 'integer',
          default: 0
        },
        {
          name: 'created_at',
          type: 'datetime',
          default: 'CURRENT_TIMESTAMP'
        }
      ]
    }));

    // Создание внешнего ключа
    await queryRunner.createForeignKey('orders', new TableForeignKey({
      columnNames: ['user_id'],
      referencedColumnNames: ['id'],
      referencedTableName: 'users',
      onDelete: 'CASCADE'
    }));
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('orders');
    await queryRunner.dropTable('users');
  }
}