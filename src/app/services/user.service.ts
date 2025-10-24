// src/app/services/user.service.ts
import { Injectable } from '@angular/core';
import { Repository } from 'typeorm';
import { DatabaseService } from './database.service';
import { User } from '../entities/user.entity';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private repository: Repository<User>;

  constructor(private databaseService: DatabaseService) {
    // Получаем репозиторий после инициализации базы данных
    this.repository = this.databaseService.userRepository;
  }

  /**
   * Добавление нового пользователя
   */
  async addUser(userData: {
    name: string;
    email: string;
    sync_status?: number;
  }): Promise<User> {
    try {
      // Проверяем, существует ли пользователь с таким email
      const existingUser = await this.repository.findOne({
        where: { email: userData.email }
      });

      if (existingUser) {
        throw new Error(`Пользователь с email ${userData.email} уже существует`);
      }

      // Создаем нового пользователя
      const user = this.repository.create({
        name: userData.name,
        email: userData.email,
        sync_status: userData.sync_status || 0 // По умолчанию не синхронизирован
      });

      // Сохраняем в базу данных
      const savedUser = await this.repository.save(user);
      
      console.log('Пользователь добавлен:', savedUser);
      return savedUser;

    } catch (error) {
      console.error('Ошибка при добавлении пользователя:', error);
      throw error;
    }
  }

  /**
   * Получение всех пользователей
   */
  async getUsers(options?: {
    withOrders?: boolean;
    onlyUnsynced?: boolean;
    orderBy?: 'name' | 'created_at' | 'email';
    orderDirection?: 'ASC' | 'DESC';
  }): Promise<User[]> {
    try {
      const {
        withOrders = false,
        onlyUnsynced = false,
        orderBy = 'created_at',
        orderDirection = 'DESC'
      } = options || {};

      // Создаем query builder для гибкости
      const queryBuilder = this.repository.createQueryBuilder('user');

      // Если нужно загрузить связанные заказы
      if (withOrders) {
        queryBuilder.leftJoinAndSelect('user.orders', 'orders');
      }

      // Фильтр по синхронизации
      if (onlyUnsynced) {
        queryBuilder.where('user.sync_status = :syncStatus', { syncStatus: 0 });
      }

      // Сортировка
      queryBuilder.orderBy(`user.${orderBy}`, orderDirection);

      // Выполняем запрос
      const users = await queryBuilder.getMany();
      
      console.log(`Получено пользователей: ${users.length}`);
      return users;

    } catch (error) {
      console.error('Ошибка при получении пользователей:', error);
      throw error;
    }
  }

  /**
   * Альтернативная версия getUsers с использованием find()
   */
  async getUsersSimple(): Promise<User[]> {
    try {
      return await this.repository.find({
        order: {
          created_at: 'DESC'
        }
      });
    } catch (error) {
      console.error('Ошибка при получении пользователей:', error);
      throw error;
    }
  }

  /**
   * Получение пользователя по ID
   */
  async getUserById(id: number, withOrders: boolean = false): Promise<User | null> {
    try {
      const options: any = {
        where: { id }
      };

      if (withOrders) {
        options.relations = ['orders'];
      }

      return await this.repository.findOne(options);
    } catch (error) {
      console.error(`Ошибка при получении пользователя с ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Получение пользователя по email
   */
  async getUserByEmail(email: string): Promise<User | null> {
    try {
      return await this.repository.findOne({
        where: { email }
      });
    } catch (error) {
      console.error(`Ошибка при получении пользователя с email ${email}:`, error);
      throw error;
    }
  }

  /**
   * Обновление пользователя
   */
  async updateUser(id: number, userData: Partial<User>): Promise<User> {
    try {
      await this.repository.update(id, userData);
      const updatedUser = await this.getUserById(id);
      
      if (!updatedUser) {
        throw new Error(`Пользователь с ID ${id} не найден`);
      }
      
      return updatedUser;
    } catch (error) {
      console.error(`Ошибка при обновлении пользователя с ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Удаление пользователя
   */
  async deleteUser(id: number): Promise<void> {
    try {
      const result = await this.repository.delete(id);
      
      if (result.affected === 0) {
        throw new Error(`Пользователь с ID ${id} не найден`);
      }
      
      console.log(`Пользователь с ID ${id} удален`);
    } catch (error) {
      console.error(`Ошибка при удалении пользователя с ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Получение несинхронизированных пользователей
   */
  async getUnsyncedUsers(): Promise<User[]> {
    return this.getUsers({
      onlyUnsynced: true,
      orderBy: 'created_at',
      orderDirection: 'ASC'
    });
  }

  /**
   * Пометить пользователей как синхронизированные
   */
  async markUsersAsSynced(userIds: number[]): Promise<void> {
    try {
      await this.repository
        .createQueryBuilder()
        .update(User)
        .set({ sync_status: 1 })
        .where('id IN (:...ids)', { ids: userIds })
        .execute();
      
      console.log(`Пользователи ${userIds.join(', ')} помечены как синхронизированные`);
    } catch (error) {
      console.error('Ошибка при пометке пользователей как синхронизированных:', error);
      throw error;
    }
  }
}