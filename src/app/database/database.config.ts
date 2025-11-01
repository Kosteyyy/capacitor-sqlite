// import { DataSource } from 'typeorm';
// import { CapacitorSQLite, } from '@capacitor-community/sqlite';
// import { Order } from '../entities/order.entity';
// import { User } from '../entities/user.entity';
// import { InitialSetup1700000000000 } from '../migrations/1700000000000-InitialSetup';

// export const AppDataSource = new DataSource({
//   type: 'capacitor',
//   driver: CapacitorSQLite,
//   database: 'myapp.db',
//   name: 'myapp.db',
//   mode: 'no-encryption',
//   version: 1,
//   logging: ['error', 'query'],
//   synchronize: false, // Используем миграции вместо synchronize
//   migrationsRun: true,
//  entities: [User, Order
//  ],
//   migrations: [InitialSetup1700000000000],
// });