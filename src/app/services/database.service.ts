// src/app/services/database.service.ts
import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private sqlite: SQLiteConnection;
  private db: SQLiteDBConnection | null = null;
  private readonly DB_NAME = 'myapp.db';
  private readonly DB_VERSION = 1;

  constructor() {
    this.sqlite = new SQLiteConnection(CapacitorSQLite);
  }

  async initializeDatabase(): Promise<void> {
    try {
      // Проверяем доступность SQLite
      if (Capacitor.getPlatform() === 'web') {
        // Для веб-версии можно использовать альтернативное хранилище
        console.log('SQLite не доступен в браузере');
        return;
      }

      // Открываем или создаем базу данных
      this.db = await this.sqlite.createConnection(
        this.DB_NAME,
        false,
        'no-encryption',
        this.DB_VERSION,
        false
      );

      await this.db.open();

      // Создаем таблицы
      await this.createTables();
      
      console.log('База данных инициализирована');
    } catch (error) {
      console.error('Ошибка инициализации базы данных:', error);
    }
  }

  private async createTables(): Promise<void> {
    const createUserTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        sync_status INTEGER DEFAULT 0, -- 0 = не синхронизирован, 1 = синхронизирован
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `;

    const createOrdersTable = `
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        product_name TEXT NOT NULL,
        quantity INTEGER,
        price REAL,
        sync_status INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
      );
    `;

    if (this.db) {
      await this.db.execute(createUserTable);
      await this.db.execute(createOrdersTable);
    }
  }

  // Пример метода для добавления данных
  async addUser(user: { name: string; email: string }): Promise<any> {
    if (!this.db) {
      throw new Error('База данных не инициализирована');
    }

    const query = `INSERT INTO users (name, email) VALUES (?, ?)`;
    const result = await this.db.run(query, [user.name, user.email]);
    return result;
  }

  // Пример метода для получения данных
  async getUsers(): Promise<any[]> {
    if (!this.db) {
      throw new Error('База данных не инициализирована');
    }

    const query = `SELECT * FROM users`;
    const result = await this.db.query(query);
    return result.values || [];
  }

  // Закрытие соединения
  async closeDatabase(): Promise<void> {
    if (this.db) {
      await this.sqlite.closeConnection(this.DB_NAME, false);
    }
  }
}