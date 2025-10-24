// src/app/entities/user.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Order } from './order.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  email: string;

  @Column({ default: 0 })
  sync_status: number;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => Order, order => order.user)
  orders: Order[];
}