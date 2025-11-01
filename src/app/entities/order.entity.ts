import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id' })
  userId!: number;

  @Column('decimal', { name: 'total_amount', precision: 10, scale: 2 })
  totalAmount!: number;
  
  @Column()
  status!: string; // pending, completed, cancelled

  @Column({ default: () => "datetime('now')" })
  createdAt!: Date;

  @ManyToOne(() => User, user => user.orders)
  @JoinColumn({ name: 'user_id' })
  user?: User;
}