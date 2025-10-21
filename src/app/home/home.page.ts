import { Component } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButton } from '@ionic/angular/standalone';
import { DatabaseService } from '../services/database.service';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButton, JsonPipe],
})
export class HomePage {
  users: any[] = [];

  constructor(private databaseService: DatabaseService) {}

  async ionViewDidEnter() {
    await this.loadUsers();
  }

  async addUser() {
    const user = {
      name: 'Иван Иванов',
      email: 'ivan@example.com',
    };

    await this.databaseService.addUser(user);
    await this.loadUsers();
  }

  async loadUsers() {
    this.users = await this.databaseService.getUsers();
  }
}
