// src/app/services/database.service.ts
import { Injectable } from '@angular/core';
import { Platform } from '@ionic/angular';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { DataSource, Repository, ObjectType, ObjectLiteral } from 'typeorm';
import { User } from '../entities/user.entity';
import { Order } from '../entities/order.entity';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private dataSource: DataSource;
  private sqlite: SQLiteConnection;
  private db: SQLiteDBConnection;
  private isInitialized = false;

  constructor(private platform: Platform) {
    this.initializeDataSource();
  }

  private initializeDataSource() {
    this.dataSource = new DataSource({
      type: 'capacitor',
      driver: CapacitorSQLite,
      database: 'myapp.db',
      mode: 'no-encryption',
      version: 1,
      synchronize: true,
      entities: [User, Order],
      logging: ['error'],
      extra: {
        // Дополнительные опции
      }
    });
  }

  async initializeDatabase(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      // Ждем готовности платформы
      await this.platform.ready();

      // Инициализируем SQLite вручную
      await this.initializeSQLite();

      // Затем инициализируем TypeORM DataSource
      if (!this.dataSource.isInitialized) {
        await this.dataSource.initialize();
      }

      this.isInitialized = true;
      console.log('TypeORM DataSource инициализирован');

    } catch (error) {
      console.error('Ошибка инициализации TypeORM DataSource:', error);
      throw error;
    }
  }

  private async initializeSQLite(): Promise<void> {
    try {
      this.sqlite = new SQLiteConnection(CapacitorSQLite);

      // Создаем соединение с базой данных
      this.db = await this.sqlite.createConnection(
        'myapp.db',
        false,
        'no-encryption',
        1,
        false
      );

      // Открываем базу данных
      await this.db.open();

      console.log('SQLite база данных открыта');

    } catch (error) {
      console.error('Ошибка инициализации SQLite:', error);
      throw error;
    }
  }

  getRepository<T extends ObjectLiteral>(entity: ObjectType<T>): Repository<T> {
    if (!this.isInitialized) {
      throw new Error('DataSource не инициализирован');
    }
    return this.dataSource.getRepository(entity);
  }

  async closeConnection(): Promise<void> {
    if (this.dataSource.isInitialized) {
      await this.dataSource.destroy();
      this.isInitialized = false;
    }
    if (this.db) {
      await this.sqlite.closeConnection('myapp.db', false);
      this.isInitialized = false;
      console.log('База данных закрыта');
    }
  }

  get userRepository(): Repository<User> {
    return this.getRepository(User);
  }

  get orderRepository(): Repository<Order> {
    return this.getRepository(Order);
  }
}