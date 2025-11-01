import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  userId!: number;

  @Column('decimal', { precision: 10, scale: 2 })
  totalAmount!: number;

  @Column()
  status!: string; // pending, completed, cancelled

  @Column({ default: () => "datetime('now')" })
  createdAt!: Date;

  @ManyToOne(() => User, user => user.orders)
  @JoinColumn({ name: 'userId' })
  user!: User;
}