import { Component, OnInit, OnDestroy } from '@angular/core';
import { User } from '../entities/user.entity';
import { Order } from '../entities/order.entity';
import { DatabaseService } from '../services/database.service';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
} from '@ionic/angular/standalone';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButton, JsonPipe],
})
export class HomePage implements OnInit {
  loading = false;
  errorMessage = '';

  users: User[] = [];
  orders: Order[] = [];

  constructor(private databaseService: DatabaseService) {}

  async ngOnInit() {
    // const dataSource = this.databaseService.getDataSource();
    // const userRepository = dataSource.getRepository(User);
    // const orderRepository = dataSource.getRepository(Order);

    // // Создание пользователя
    // const user = new User();
    // user.name = 'John Doe';
    // user.email = 'john@example.com';
    // user.phone = '+1234567890';
    // const savedUser = await userRepository.save(user);

    // // Создание заказа для пользователя
    // const order = new Order();
    // order.userId = savedUser.id;
    // order.totalAmount = 99.99;
    // order.status = 'pending';
    // await orderRepository.save(order);

    // // Получение всех пользователей
    // this.users = await userRepository.find();

    // // Получение всех заказов с пользователями
    // this.orders = await orderRepository.find({
    //   relations: ['user'],
    // });

    // // Получение конкретного пользователя с его заказами
    // const userWithOrders = await userRepository.findOne({
    //   where: { id: savedUser.id },
    //   relations: ['orders'],
    // });

    // console.log('User with orders:', userWithOrders);
  }

  // Проверка статуса миграций
  async checkMigrations() {
    const migrations = await this.databaseService.getMigrations();
    console.log('Executed migrations:', migrations);
  }

  // Откат последней миграции (только для разработки!)
  async revertMigration() {
    await this.databaseService.revertLastMigration();
  }

  addNewUser() {}
}
