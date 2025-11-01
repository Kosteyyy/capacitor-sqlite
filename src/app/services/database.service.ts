import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { DataSource } from 'typeorm';
import { User } from '../entities/user.entity';
import { Order } from '../entities/order.entity';
import { CreateUsers1699000000000 } from '../migrations/1699000000000-CreateUsers';
import { CreateOrders1699000000001 } from '../migrations/1699000000001-CreateOrders';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private dataSource!: DataSource;
  private sqlite!: SQLiteConnection;
  private db!: SQLiteDBConnection;
  private isInitialized = false;
  private platform: string;
  private dbName = 'myapp.db';

  constructor() {
    this.platform = Capacitor.getPlatform();
  }

  async initializeDatabase(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      // Инициализируем SQLite плагин
      this.sqlite = new SQLiteConnection(CapacitorSQLite);
      console.log("🚀 ~ DatabaseService ~ initializeDatabase ~ this.sqlite:", this.sqlite);

      // Для веб-платформы нужна дополнительная инициализация
      if (this.platform === 'web') {
        // await this.initWebStore();
        console.error("База данных не инициализируется в web версии");
        return;
      }

      // Для Android/iOS - инициализируем плагин
      // if (this.platform === 'android' || this.platform === 'ios') {
      //   await this.sqlite.initWebStore();
      // }

      // Проверяем существование БД
      // const checkConnection = await CapacitorSQLite.checkConnectionsConsistency({
      //   dbNames: [this.dbName],
      //   openModes: ['RW']
      // });

      // let isConnection = false;
      // if (checkConnection.result) {
      //   const connResult = await CapacitorSQLite.isDBOpen({
      //     database: this.dbName,
      //     readonly: false
      //   });
      //   isConnection = connResult.result as boolean; 
      // }

      // if (isConnection) {
      //   // Получаем существующее подключение
      //   this.db = await this.sqlite.retrieveConnection(this.dbName, false);
      // } else {
      //   // Создаем новое подключение
      //   console.log("🚀 ~ DatabaseService ~ initializeDatabase ~ isConnection:", isConnection)
      //   this.db = await this.sqlite.createConnection(
      //     this.dbName,
      //     false,
      //     'no-encryption',
      //     1,
      //     false
      //   );
      // }

      // // Открываем БД
      // const open = await this.db.open();
      // console.log("🚀 ~ DatabaseService ~ initializeDatabase ~ open:", open);

      // Инициализация TypeORM DataSource с миграциями
      this.dataSource = new DataSource({
        type: 'capacitor',
        driver: this.sqlite,
        database: this.dbName,
        entities: [User, Order],
        migrations: [
          CreateUsers1699000000000,
          CreateOrders1699000000001,
        ],
        migrationsRun: true,
        synchronize: false,
        logging: ['error', 'query', 'schema'],
      });
      
      console.log("🚀 ~ DatabaseService ~ initializeDatabase ~ this.dataSource:", this.dataSource)

      const initializedDataSource = await this.dataSource.initialize();

       console.log("🚀 ~ DatabaseService ~ initializeDatabase ~ AFTER INITIALIZE(): ", initializedDataSource)
      
      // Запускаем миграции
      await this.runMigrations();
      
      this.isInitialized = true;
      console.log('Database initialized successfully');
      
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    }
  }

  private async initWebStore(): Promise<void> {
    try {
      await CapacitorSQLite.initWebStore();
      console.log('Web store initialized');
    } catch (error) {
      console.error('Error initializing web store:', error);
      throw error;
    }
  }

  private async runMigrations(): Promise<void> {
    console.log("🚀 ~ DatabaseService ~ runMigrations ENTER");
    try {
      const pendingMigrations = await this.dataSource.showMigrations();
      console.log("🚀 ~ DatabaseService ~ runMigrations ~ pendingMigrations:", pendingMigrations);
      
      if (pendingMigrations) {
        console.log('Running pending migrations...');
        await this.dataSource.runMigrations();
        console.log('Migrations completed successfully');
      } else {
        console.log('No pending migrations');
      }
    } catch (error) {
      console.error('Error running migrations:', error);
      throw error;
    }
  }

  async revertLastMigration(): Promise<void> {
    try {
      await this.dataSource.undoLastMigration();
      console.log('Last migration reverted successfully');
    } catch (error) {
      console.error('Error reverting migration:', error);
      throw error;
    }
  }

  async getMigrations(): Promise<any[]> {
    return await this.dataSource.query(
      'SELECT * FROM migrations ORDER BY timestamp DESC'
    );
  }

  getDataSource(): DataSource {
    if (!this.isInitialized) {
      throw new Error('Database not initialized. Call initializeDatabase() first.');
    }
    return this.dataSource;
  }

  async closeDatabase(): Promise<void> {
    try {
      if (this.dataSource && this.dataSource.isInitialized) {
        await this.dataSource.destroy();
      }
      
      if (this.db) {
        await this.db.close();
        await CapacitorSQLite.closeConnection({
          database: this.dbName,
          readonly: false
        });
      }
      
      this.isInitialized = false;
      console.log('Database closed successfully');
    } catch (error) {
      console.error('Error closing database:', error);
    }
  }

  // Метод для сохранения БД на диск (для веб)
  async saveToStore(): Promise<void> {
    if (this.platform === 'web') {
      try {
        await CapacitorSQLite.saveToStore({ database: this.dbName });
        console.log('Database saved to store');
      } catch (error) {
        console.error('Error saving to store:', error);
      }
    }
  }
}