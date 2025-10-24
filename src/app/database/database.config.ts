// src/app/database/database.config.ts
import { DataSourceOptions } from 'typeorm';
import { User } from '../entities/user.entity';
import { Order } from '../entities/order.entity';

export const databaseConfig: DataSourceOptions = {
  type: 'cordova',
  database: 'myapp.db',
  location: 'default',
  logging: ['error', 'query', 'schema'],
  synchronize: true, // В продакшене использовать миграции вместо true
  
  // Явно указываем сущности
  entities: [User, Order],
  
  // Для миграций
  migrations: ['src/app/migrations/*{.ts,.js}'],
  migrationsTableName: 'migrations',
  
  // Дополнительные опции
  extra: {
    // Опции для cordova
    // poolSize: 10,
    // connectionLimit: 10
  }
};