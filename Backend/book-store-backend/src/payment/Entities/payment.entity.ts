import {Entity,PrimaryGeneratedColumn,Column,OneToOne,JoinColumn} from 'typeorm';
import { Order } from 'src/Orders/Entities/order.entity';

@Entity()
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  cardType: string;

  @Column()
  cardLast4Digits: string;

  @Column()
  amount: number;

  @Column({ default: 'SUCCESS' })
  status: string;

  @OneToOne(() => Order)
  @JoinColumn()
  order: Order;
}
