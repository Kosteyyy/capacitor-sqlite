import { Component } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
} from '@ionic/angular/standalone';
import { DatabaseService } from '../services/database.service';
import { Platform } from '@ionic/angular';
import { JsonPipe } from '@angular/common';
import { User } from '../entities/user.entity';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButton, JsonPipe],
})
export class HomePage {
  users: User[] = [];
  isLoading = false;
  errorMessage = '';
  constructor(
    private databaseService: DatabaseService,
    private platform: Platform,
    private userService: UserService
  ) {
    this.initializeApp();
  }

  async ionViewDidEnter() {
    await this.loadUsers();
  }

  async initializeApp() {
    await this.platform.ready();

    try {
      await this.databaseService.initializeDatabase();

      // Запуск миграций (опционально)
      // await this.databaseService.runMigrations();

      console.log('Приложение инициализировано');
    } catch (error) {
      console.error('Ошибка инициализации приложения:', error);
    }
  }

  async loadUsers() {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      // Простая загрузка
      // this.users = await this.userService.getUsersSimple();

      // Расширенная загрузка с опциями
      this.users = await this.userService.getUsers({
        withOrders: true, // Загружаем связанные заказы
        orderBy: 'name', // Сортировка по имени
        orderDirection: 'ASC', // По возрастанию
      });
    } catch (error: any) {
      this.errorMessage = error.message || 'Ошибка при загрузке пользователей';
      console.error('Ошибка:', error);
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Добавление нового пользователя
   */
  async addNewUser() {
    this.errorMessage = '';

    try {
      const newUser = await this.userService.addUser({
        name: `Пользователь ${new Date().getTime()}`,
        email: `user${new Date().getTime()}@example.com`,
      });

      // Обновляем список
      await this.loadUsers();

      console.log('Новый пользователь добавлен:', newUser);
    } catch (error: any) {
      this.errorMessage = error.message || 'Ошибка при добавлении пользователя';
      console.error('Ошибка:', error);
    }
  }

  /**
   * Добавление пользователя с кастомными данными
   */
  async addCustomUser() {
    const name = prompt('Введите имя пользователя:');
    const email = prompt('Введите email:');

    if (name && email) {
      try {
        await this.userService.addUser({ name, email });
        await this.loadUsers();
      } catch (error: any) {
        this.errorMessage = error.message;
      }
    }
  }

  /**
   * Удаление пользователя
   */
  async deleteUser(userId: number) {
    if (confirm('Вы уверены, что хотите удалить этого пользователя?')) {
      try {
        await this.userService.deleteUser(userId);
        await this.loadUsers();
      } catch (error: any) {
        this.errorMessage = error.message;
      }
    }
  }

  /**
   * Обновление пользователя
   */
  async updateUser(user: User) {
    const newName = prompt('Введите новое имя:', user.name);

    if (newName && newName !== user.name) {
      try {
        await this.userService.updateUser(user.id, { name: newName });
        await this.loadUsers();
      } catch (error: any) {
        this.errorMessage = error.message;
      }
    }
  }
}
