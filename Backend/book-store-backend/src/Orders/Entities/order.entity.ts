import {Entity,PrimaryGeneratedColumn,ManyToOne,OneToMany,OneToOne,Column,CreateDateColumn} from 'typeorm';
import { User } from 'src/Users/Entities/user.entity';
import { OrderItem } from './order-item.entity';
import { Payment } from 'src/payment/Entities/payment.entity';

@Entity()
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  totalAmount: number;

  @Column({ default: 'PAID' })
  status: string;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.orders)
  user: User;
  @OneToOne(() => Payment, payment => payment.order)
  payment: Payment;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items: OrderItem[];
}
